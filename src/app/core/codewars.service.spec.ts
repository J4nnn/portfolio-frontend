import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { CodewarsService } from './codewars.service';
import { FALLBACK_CODEWARS_STATS, SITE_CONFIG } from './config';

const STATS_URL = `https://www.codewars.com/api/v1/users/${SITE_CONFIG.codewarsUsername}`;

describe('CodewarsService', () => {
  let service: CodewarsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CodewarsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('extracts overall rank, honor and challenge counts from the raw API shape', async () => {
    const promise = firstValueFrom(service.getStats());

    httpMock.expectOne(STATS_URL).flush({
      username: 'J4nn',
      honor: 250,
      ranks: {
        overall: { rank: -6, name: '6 kyu', color: 'yellow' },
        languages: {
          typescript: { rank: -6, name: '6 kyu', color: 'yellow', score: 500 },
          javascript: { rank: -5, name: '5 kyu', color: 'blue', score: 700 },
        },
      },
      codeChallenges: { totalAttempted: 40, totalCompleted: 30 },
    });

    const stats = await promise;
    expect(stats).toEqual({
      username: 'J4nn',
      honor: 250,
      rank: '6 kyu',
      rankColorName: 'yellow',
      completed: 30,
      attempted: 40,
      languages: ['typescript', 'javascript'],
      profileUrl: `https://www.codewars.com/users/${SITE_CONFIG.codewarsUsername}`,
    });
  });

  it('caps the languages list at 4 entries', async () => {
    const promise = firstValueFrom(service.getStats());

    httpMock.expectOne(STATS_URL).flush({
      username: 'J4nn',
      honor: 10,
      ranks: {
        overall: { rank: -8, name: '8 kyu', color: 'white' },
        languages: {
          a: { rank: -8, name: '8 kyu', color: 'white', score: 1 },
          b: { rank: -8, name: '8 kyu', color: 'white', score: 1 },
          c: { rank: -8, name: '8 kyu', color: 'white', score: 1 },
          d: { rank: -8, name: '8 kyu', color: 'white', score: 1 },
          e: { rank: -8, name: '8 kyu', color: 'white', score: 1 },
        },
      },
      codeChallenges: { totalAttempted: 1, totalCompleted: 1 },
    });

    const stats = await promise;
    expect(stats.languages).toHaveLength(4);
  });

  it('falls back to the curated stats on a 403 and reports status "fallback"', async () => {
    const promise = firstValueFrom(service.getStatsResult());

    // retry(1) means the request is issued twice before the error propagates.
    httpMock.expectOne(STATS_URL).flush('rate limited', { status: 403, statusText: 'Forbidden' });
    httpMock.expectOne(STATS_URL).flush('rate limited', { status: 403, statusText: 'Forbidden' });

    const result = await promise;
    expect(result.status).toBe('fallback');
    expect(result.data).toEqual(FALLBACK_CODEWARS_STATS);
  });

  it('serves a sessionStorage hit without issuing an HTTP request', async () => {
    const cached = {
      username: 'J4nn',
      honor: 999,
      rank: '4 kyu',
      rankColorName: 'purple',
      completed: 60,
      attempted: 70,
      languages: ['typescript'],
      profileUrl: `https://www.codewars.com/users/${SITE_CONFIG.codewarsUsername}`,
    };
    sessionStorage.setItem(
      'j4nn:codewars-stats',
      JSON.stringify({ value: cached, storedAt: Date.now() }),
    );

    // Re-inject so the service reads the field initializer after the cache is primed —
    // CodewarsService reads the cache once, in its constructor.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const freshService = TestBed.inject(CodewarsService);
    const freshHttpMock = TestBed.inject(HttpTestingController);

    const stats = await firstValueFrom(freshService.getStats());
    expect(stats).toEqual(cached);
    freshHttpMock.expectNone(STATS_URL);
    freshHttpMock.verify();
  });
});
