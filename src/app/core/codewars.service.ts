import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, retry, shareReplay, tap } from 'rxjs/operators';
import { FALLBACK_CODEWARS_STATS, SITE_CONFIG } from './config';
import { readCache, writeCache } from './session-cache';

export interface CodewarsStats {
  username: string;
  honor: number;
  rank: string;
  rankColorName: string;
  completed: number;
  attempted: number;
  languages: string[];
  profileUrl: string;
}

/**
 * 'ready' is live (or session-cached live) data from the Codewars API. 'fallback' is the
 * curated static object in config.ts, used when the API is rate-limited or unreachable —
 * the UI should be able to tell the two apart rather than presenting fallback data as live.
 */
export type CodewarsStatsStatus = 'ready' | 'fallback';

export interface CodewarsStatsResult {
  status: CodewarsStatsStatus;
  data: CodewarsStats;
}

interface RawCodewarsUser {
  username: string;
  honor: number;
  ranks: {
    overall: { rank: number; name: string; color: string };
    languages: Record<string, { rank: number; name: string; color: string; score: number }>;
  };
  codeChallenges: { totalAttempted: number; totalCompleted: number };
}

const CACHE_KEY = 'j4nn:codewars-stats';
const CACHE_TTL_MS = 30 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class CodewarsService {
  private readonly http = inject(HttpClient);
  // External APIs are fetched in the browser only — see CLAUDE.md's prerendering
  // invariant. This is a second, defensive guard: even if a caller invokes this service on
  // the server, it must short-circuit before any HTTP call rather than depend on Codewars.
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly result$: Observable<CodewarsStatsResult> = this.buildResult$();

  private buildResult$(): Observable<CodewarsStatsResult> {
    if (!this.isBrowser) {
      return of({ status: 'fallback', data: FALLBACK_CODEWARS_STATS });
    }

    const cached = readCache<CodewarsStats>(CACHE_KEY, CACHE_TTL_MS, this.isBrowser);
    if (cached) {
      return of({ status: 'ready', data: cached });
    }

    return this.http
      .get<RawCodewarsUser>(`https://www.codewars.com/api/v1/users/${SITE_CONFIG.codewarsUsername}`)
      .pipe(
        map((user) => ({
          username: user.username,
          honor: user.honor,
          rank: user.ranks.overall.name,
          rankColorName: user.ranks.overall?.color ?? 'white',
          completed: user.codeChallenges.totalCompleted,
          attempted: user.codeChallenges.totalAttempted,
          languages: Object.keys(user.ranks.languages).slice(0, 4),
          profileUrl: `https://www.codewars.com/users/${SITE_CONFIG.codewarsUsername}`,
        })),
        retry(1),
        tap((data) => writeCache(CACHE_KEY, data, this.isBrowser)),
        map((data): CodewarsStatsResult => ({ status: 'ready', data })),
        catchError(() =>
          of({ status: 'fallback', data: FALLBACK_CODEWARS_STATS } as CodewarsStatsResult),
        ),
        shareReplay(1),
      );
  }

  /**
   * Stats only, defaulting fallback data to look like a normal successful response so
   * existing consumers keep working unchanged. Prefer {@link getStatsResult} in new code
   * that wants to distinguish live data from the curated fallback.
   */
  getStats(): Observable<CodewarsStats> {
    return this.result$.pipe(map((r) => r.data));
  }

  /** Stats plus whether they are live/cached ('ready') or the curated fallback ('fallback'). */
  getStatsResult(): Observable<CodewarsStatsResult> {
    return this.result$;
  }
}
