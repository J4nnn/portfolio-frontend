import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { GithubService } from './github.service';
import { FALLBACK_REPOS, SITE_CONFIG } from './config';

const REPOS_URL = `https://api.github.com/users/${SITE_CONFIG.githubUsername}/repos?sort=updated&per_page=20&type=owner`;

describe('GithubService', () => {
  let service: GithubService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GithubService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('filters out forks and maps kebab-case names to space-separated titles', async () => {
    const promise = firstValueFrom(service.getRepos());

    httpMock.expectOne(REPOS_URL).flush([
      {
        name: 'my-cool-project',
        description: 'A project.',
        html_url: 'https://github.com/J4nnn/my-cool-project',
        topics: ['angular'],
        language: 'TypeScript',
        stargazers_count: 3,
        fork: false,
      },
      {
        name: 'a-fork-of-someone-elses-repo',
        description: 'Not mine.',
        html_url: 'https://github.com/J4nnn/a-fork-of-someone-elses-repo',
        topics: [],
        language: 'JavaScript',
        stargazers_count: 0,
        fork: true,
      },
    ]);

    const repos = await promise;
    expect(repos).toHaveLength(1);
    expect(repos[0]).toEqual({
      title: 'my cool project',
      description: 'A project.',
      tags: ['TypeScript', 'angular'],
      url: 'https://github.com/J4nnn/my-cool-project',
      stars: 3,
    });
  });

  it('falls back to a "No description provided." string when description is null', async () => {
    const promise = firstValueFrom(service.getRepos());

    httpMock.expectOne(REPOS_URL).flush([
      {
        name: 'undocumented',
        description: null,
        html_url: 'https://github.com/J4nnn/undocumented',
        topics: [],
        language: null,
        stargazers_count: 0,
        fork: false,
      },
    ]);

    const repos = await promise;
    expect(repos[0].description).toBe('No description provided.');
    expect(repos[0].tags).toEqual([]);
  });

  it('falls back to the curated repo list on a 403 and reports status "fallback"', async () => {
    const promise = firstValueFrom(service.getReposResult());

    // retry(1) means the request is issued twice before the error propagates.
    httpMock.expectOne(REPOS_URL).flush('rate limited', { status: 403, statusText: 'Forbidden' });
    httpMock.expectOne(REPOS_URL).flush('rate limited', { status: 403, statusText: 'Forbidden' });

    const result = await promise;
    expect(result.status).toBe('fallback');
    expect(result.data).toEqual(FALLBACK_REPOS);
  });

  it('serves a sessionStorage hit without issuing an HTTP request', async () => {
    const cached = [
      {
        title: 'cached repo',
        description: 'From cache.',
        tags: ['TypeScript'],
        url: 'https://github.com/J4nnn/cached-repo',
        stars: 5,
      },
    ];
    sessionStorage.setItem(
      'j4nn:github-repos',
      JSON.stringify({ value: cached, storedAt: Date.now() }),
    );

    // Re-inject so the service reads the field initializer after the cache is primed —
    // GithubService reads the cache once, in its constructor.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const freshService = TestBed.inject(GithubService);
    const freshHttpMock = TestBed.inject(HttpTestingController);

    const repos = await firstValueFrom(freshService.getRepos());
    expect(repos).toEqual(cached);
    freshHttpMock.expectNone(REPOS_URL);
    freshHttpMock.verify();
  });
});
