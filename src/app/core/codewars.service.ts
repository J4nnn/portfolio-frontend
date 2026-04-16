import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface CodewarsStats {
  username: string;
  honor: number;
  rank: string;
  rankColor: string;
  completed: number;
  attempted: number;
  languages: string[];
  profileUrl: string;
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

const RANK_COLORS: Record<string, string> = {
  white:  '#9ca3af',
  yellow: '#fbbf24',
  blue:   '#60a5fa',
  purple: '#a78bfa',
  black:  '#e5e7eb',
  red:    '#f87171',
};

@Injectable({ providedIn: 'root' })
export class CodewarsService {
  private readonly http = inject(HttpClient);
  private readonly username = 'J4nn';

  getStats(): Observable<CodewarsStats> {
    const url = `https://www.codewars.com/api/v1/users/${this.username}`;
    return this.http.get<RawCodewarsUser>(url).pipe(
      map(user => ({
        username: user.username,
        honor: user.honor,
        rank: user.ranks.overall.name,
        rankColor: RANK_COLORS[user.ranks.overall.color] ?? '#9ca3af',
        completed: user.codeChallenges.totalCompleted,
        attempted: user.codeChallenges.totalAttempted,
        languages: Object.keys(user.ranks.languages).slice(0, 4),
        profileUrl: `https://www.codewars.com/users/${this.username}`,
      }))
    );
  }
}
