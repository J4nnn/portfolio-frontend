import { toSignal } from '@angular/core/rxjs-interop';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  afterRenderEffect,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GithubService, GithubRepo } from '../../core/github.service';
import { CodewarsService, CodewarsStats } from '../../core/codewars.service';
import { I18nService } from '../../core/i18n.service';
import { animateOnScroll, prefersReducedMotion } from '../../core/animations';
import gsap from 'gsap';
import { catchError, map, of, startWith } from 'rxjs';

interface ReposState {
  status: 'loading' | 'ready' | 'fallback' | 'error';
  data: GithubRepo[];
}

interface CodewarsState {
  status: 'loading' | 'ready' | 'fallback' | 'error';
  data: CodewarsStats | null;
}

@Component({
  selector: 'app-projects',
  imports: [
    MatCardModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Projects implements AfterViewInit, OnDestroy {
  private readonly github = inject(GithubService);
  private readonly codewars = inject(CodewarsService);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly t = inject(I18nService).t;
  // External APIs are fetched in the browser only — prerendering must not
  // depend on GitHub/Codewars availability at build time.
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly reposState = toSignal(
    this.isBrowser
      ? this.github.getReposResult().pipe(
          map((res): ReposState => ({ status: res.status, data: res.data })),
          startWith({ status: 'loading', data: [] } as ReposState),
          catchError(() => of({ status: 'error', data: [] } as ReposState)),
        )
      : of({ status: 'loading', data: [] } as ReposState),
    { initialValue: { status: 'loading', data: [] } },
  );

  protected readonly cwState = toSignal(
    this.isBrowser
      ? this.codewars.getStatsResult().pipe(
          map((res): CodewarsState => ({ status: res.status, data: res.data })),
          startWith({ status: 'loading', data: null } as CodewarsState),
          catchError((err) => {
            console.error('Codewars error:', err);
            return of({ status: 'error', data: null } as CodewarsState);
          }),
        )
      : of({ status: 'loading', data: null } as CodewarsState),
    { initialValue: { status: 'loading', data: null } },
  );

  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly cwCardRef = viewChild<ElementRef<HTMLElement>>('cwCard');
  private readonly repoCardsRef = viewChildren<unknown, ElementRef<HTMLElement>>('repoCard', {
    read: ElementRef,
  });

  private ctx: gsap.Context | null = null;
  private reposAnimated = false;
  private cwAnimated = false;

  constructor() {
    afterRenderEffect(() => {
      const state = this.reposState();
      if (this.reposAnimated) return;
      if ((state.status === 'ready' || state.status === 'fallback') && state.data.length > 0) {
        const cardElements = this.repoCardsRef();
        if (cardElements.length === 0) return;
        const cards = cardElements.map((c) => c.nativeElement);
        if (!prefersReducedMotion()) {
          gsap.from(cards, {
            opacity: 0,
            y: 48,
            rotation: 2,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.09,
          });
        }
        this.reposAnimated = true;
      }
    });

    afterRenderEffect(() => {
      const state = this.cwState();
      if (this.cwAnimated) return;
      if ((state.status === 'ready' || state.status === 'fallback') && state.data) {
        const card = this.cwCardRef()?.nativeElement;
        if (!card) return;
        if (!prefersReducedMotion()) {
          gsap.from(card, { opacity: 0, y: -24, duration: 0.7, ease: 'power3.out' });
        }
        this.cwAnimated = true;
      }
    });
  }

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = this.h2Ref()?.nativeElement;

    if (prefersReducedMotion() || !h2) return;

    gsap.set(h2, { opacity: 0, x: -44 });

    this.ctx = animateOnScroll(root, () => {
      gsap.to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
