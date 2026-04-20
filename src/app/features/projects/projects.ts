import { Component, inject, signal, OnInit, ElementRef, AfterViewInit, effect } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { GithubService, GithubRepo } from '../../core/github.service';
import { CodewarsService, CodewarsStats } from '../../core/codewars.service';
import { I18nService } from '../../core/i18n.service';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

@Component({
  selector: 'app-projects',
  imports: [MatCardModule, MatChipsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects implements OnInit, AfterViewInit {
  private readonly github = inject(GithubService);
  private readonly codewars = inject(CodewarsService);
  private readonly el = inject(ElementRef<HTMLElement>);
  readonly t = inject(I18nService).t;

  repos = signal<GithubRepo[]>([]);
  reposLoading = signal(true);
  reposError = signal(false);

  cwStats = signal<CodewarsStats | null>(null);
  cwLoading = signal(true);
  cwError = signal(false);

  constructor() {
    effect(() => {
      if (this.repos().length > 0) {
        setTimeout(() => {
          const cards = this.el.nativeElement.querySelectorAll('mat-card');
          gsap.from(cards, {
            opacity: 0,
            y: 48,
            rotation: 2,
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.09,
          });
        }, 0);
      }
    });

    effect(() => {
      if (this.cwStats()) {
        setTimeout(() => {
          const card = this.el.nativeElement.querySelector('.cw-card');
          if (card) gsap.from(card, { opacity: 0, y: -24, duration: 0.7, ease: 'power3.out' });
        }, 0);
      }
    });
  }

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = root.querySelector('h2');

    gsap.set(h2, { opacity: 0, x: -44 });

    ScrollTrigger.create({
      trigger: root,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' });
      },
    });
  }

  ngOnInit(): void {
    this.github.getRepos().subscribe({
      next: data => { this.repos.set(data); this.reposLoading.set(false); },
      error: () => { this.reposError.set(true); this.reposLoading.set(false); },
    });

    this.codewars.getStats().subscribe({
      next: data => { this.cwStats.set(data); this.cwLoading.set(false); },
      error: (err) => { console.error('Codewars error:', err); this.cwError.set(true); this.cwLoading.set(false); },
    });
  }
}
