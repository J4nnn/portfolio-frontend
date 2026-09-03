import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, retry, shareReplay, tap } from 'rxjs/operators';
import { FALLBACK_REPOS, SITE_CONFIG } from './config';
import { readCache, writeCache } from './session-cache';

export interface GithubRepo {
  title: string;
  description: string;
  tags: string[];
  url: string;
  stars: number;
}

/**
 * 'ready' is live (or session-cached live) data from the GitHub API. 'fallback' is the
 * curated static list in config.ts, used when the API is rate-limited or unreachable — the
 * UI should be able to tell the two apart rather than presenting fallback data as live.
 */
export type GithubReposStatus = 'ready' | 'fallback';

export interface GithubReposResult {
  status: GithubReposStatus;
  data: GithubRepo[];
}

interface RawRepo {
  name: string;
  description: string | null;
  html_url: string;
  topics: string[];
  language: string | null;
  stargazers_count: number;
  fork: boolean;
}

const CACHE_KEY = 'j4nn:github-repos';
const CACHE_TTL_MS = 30 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class GithubService {
  private readonly http = inject(HttpClient);
  // External APIs are fetched in the browser only — see CLAUDE.md's prerendering
  // invariant. This is a second, defensive guard: even if a caller invokes this service on
  // the server, it must short-circuit before any HTTP call rather than depend on GitHub.
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly result$: Observable<GithubReposResult> = this.buildResult$();

  private buildResult$(): Observable<GithubReposResult> {
    if (!this.isBrowser) {
      return of({ status: 'fallback', data: FALLBACK_REPOS });
    }

    const cached = readCache<GithubRepo[]>(CACHE_KEY, CACHE_TTL_MS, this.isBrowser);
    if (cached) {
      return of({ status: 'ready', data: cached });
    }

    return this.http
      .get<
        RawRepo[]
      >(`https://api.github.com/users/${SITE_CONFIG.githubUsername}/repos?sort=updated&per_page=20&type=owner`)
      .pipe(
        map((repos) =>
          repos
            .filter((r) => !r.fork)
            .map((r) => ({
              title: r.name.replace(/-/g, ' '),
              description: r.description ?? 'No description provided.',
              tags: [...(r.language ? [r.language] : []), ...r.topics],
              url: r.html_url,
              stars: r.stargazers_count,
            })),
        ),
        retry(1),
        tap((data) => writeCache(CACHE_KEY, data, this.isBrowser)),
        map((data): GithubReposResult => ({ status: 'ready', data })),
        catchError(() => of({ status: 'fallback', data: FALLBACK_REPOS } as GithubReposResult)),
        shareReplay(1),
      );
  }

  /**
   * Repos only, defaulting fallback data to look like a normal successful response so
   * existing consumers keep working unchanged. Prefer {@link getReposResult} in new code
   * that wants to distinguish live data from the curated fallback.
   */
  getRepos(): Observable<GithubRepo[]> {
    return this.result$.pipe(map((r) => r.data));
  }

  /** Repos plus whether they are live/cached ('ready') or the curated fallback ('fallback'). */
  getReposResult(): Observable<GithubReposResult> {
    return this.result$;
  }
}
