import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, retry, shareReplay } from 'rxjs/operators';
import { SITE_CONFIG } from './config';

export interface GithubRepo {
  title: string;
  description: string;
  tags: string[];
  url: string;
  stars: number;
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

@Injectable({ providedIn: 'root' })
export class GithubService {
  private readonly http = inject(HttpClient);

  private readonly repos$ = this.http
    .get<RawRepo[]>(
      `https://api.github.com/users/${SITE_CONFIG.githubUsername}/repos?sort=updated&per_page=20&type=owner`,
    )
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
      shareReplay(1),
    );

  getRepos(): Observable<GithubRepo[]> {
    return this.repos$;
  }
}
