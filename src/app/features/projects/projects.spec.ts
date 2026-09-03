import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Projects } from './projects';
import { GithubService, GithubReposResult } from '../../core/github.service';
import { CodewarsService, CodewarsStatsResult } from '../../core/codewars.service';
import { FALLBACK_CODEWARS_STATS, FALLBACK_REPOS } from '../../core/config';

describe('Projects', () => {
  let fixture: ComponentFixture<Projects>;
  let component: Projects;

  const mockGithub: Partial<GithubService> = {
    getReposResult: () =>
      of<GithubReposResult>({
        status: 'fallback',
        data: FALLBACK_REPOS,
      }),
  };

  const mockCodewars: Partial<CodewarsService> = {
    getStatsResult: () =>
      of<CodewarsStatsResult>({
        status: 'fallback',
        data: FALLBACK_CODEWARS_STATS,
      }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [
        { provide: GithubService, useValue: mockGithub },
        { provide: CodewarsService, useValue: mockCodewars },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('surfaces fallback status in reposState and cwState when services return fallback', () => {
    expect(component['reposState']().status).toBe('fallback');
    expect(component['cwState']().status).toBe('fallback');
    expect(component['reposState']().data).toEqual(FALLBACK_REPOS);
    expect(component['cwState']().data).toEqual(FALLBACK_CODEWARS_STATS);
  });

  it('renders the fallback notice in the template when in fallback state', () => {
    const el = fixture.nativeElement as HTMLElement;
    const note = el.querySelector('.fallback-note');
    expect(note).not.toBeNull();
    expect(note?.textContent?.trim()).toBeTruthy();
  });

  it('renders repository cards when in fallback state', () => {
    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('mat-card');
    expect(cards.length).toBe(FALLBACK_REPOS.length);
  });
});
