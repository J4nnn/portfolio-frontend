import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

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
  private readonly username = 'J4nnn';

  getRepos(): Observable<GithubRepo[]> {
    const url = `https://api.github.com/users/${this.username}/repos?sort=updated&per_page=20&type=owner`;
    return this.http.get<RawRepo[]>(url).pipe(
      map(repos =>
        repos
          .filter(r => !r.fork)
          .map(r => ({
            title: r.name.replace(/-/g, ' '),
            description: r.description ?? 'No description provided.',
            tags: [...(r.language ? [r.language] : []), ...r.topics],
            url: r.html_url,
            stars: r.stargazers_count,
          }))
      )
    );
  }
}
