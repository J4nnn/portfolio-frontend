import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  effect,
  inject,
  signal,
} from '@angular/core';
import { NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { SectionId, SectionNavService } from '../../core/section-nav.service';
import { prefersReducedMotion } from '../../core/animations';
import gsap from 'gsap';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#&$%!?';

@Component({
  selector: 'app-hero',
  imports: [MatButtonModule, MatIconModule, NgOptimizedImage],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero implements AfterViewInit, OnDestroy {
  readonly t = inject(I18nService).t;
  private readonly sectionNav = inject(SectionNavService);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  @ViewChild('portrait') private portraitRef!: ElementRef<HTMLElement>;
  @ViewChild('heroH1') private heroH1Ref!: ElementRef<HTMLElement>;
  @ViewChild('username') private usernameRef!: ElementRef<HTMLElement>;
  @ViewChild('subtitle') private subtitleRef!: ElementRef<HTMLElement>;
  @ViewChild('actions') private actionsRef!: ElementRef<HTMLElement>;
  private readonly fullName = 'Janer Vega';
  private readonly typingSpeed = 100;
  private readonly startDelay = 600;
  private readonly namePause = 250;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private scrambleId: ReturnType<typeof setInterval> | null = null;
  private gsapCtx: gsap.Context | null = null;

  displayedGreeting = signal('');
  displayedName = signal('');
  namingStarted = signal(false);

  constructor() {
    effect(() => {
      const greeting = this.t().hero.greeting;
      // Prerender: full text immediately so crawlers see a real <h1>.
      if (!this.isBrowser) {
        this.displayedGreeting.set(greeting);
        this.displayedName.set(this.fullName);
        this.namingStarted.set(true);
        return;
      }
      // Cancel any running animation on language change
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }
      if (this.scrambleId) {
        clearInterval(this.scrambleId);
        this.scrambleId = null;
      }
      // Reset display state
      this.displayedGreeting.set('');
      this.displayedName.set('');
      this.namingStarted.set(false);
      // Restart typing sequence
      this.timeoutId = setTimeout(() => this.typeGreeting(greeting, 0), this.startDelay);
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const root = this.el.nativeElement;

    const portrait = this.portraitRef.nativeElement;
    const h1 = this.heroH1Ref.nativeElement;
    const username = this.usernameRef.nativeElement;
    const subtitle = this.subtitleRef.nativeElement;
    const actions = this.actionsRef.nativeElement;

    this.gsapCtx = gsap.context(() => {
      if (prefersReducedMotion()) return;

      gsap.set(portrait, { opacity: 0, scale: 0.88, y: 24 });
      gsap.set(h1, { opacity: 0, y: 36 });
      gsap.set(username, { opacity: 0, y: 16 });
      gsap.set(subtitle, { opacity: 0, y: 20 });
      gsap.set(actions, { opacity: 0, y: 16 });

      gsap
        .timeline({ delay: 0.15 })
        .to(portrait, { opacity: 1, scale: 1, y: 0, duration: 1.5, ease: 'expo.out' }, 0)
        .to(h1, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' }, 0.2)
        .to(username, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.45)
        .call(() => this.scramble(username, '@J4nn', 700), [], 0.45)
        .to(subtitle, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.9)
        .to(actions, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 1.1)
        .to(portrait, { y: -14, duration: 3.8, ease: 'sine.inOut', repeat: -1, yoyo: true });
    }, root);
  }

  ngOnDestroy(): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    if (this.scrambleId) clearInterval(this.scrambleId);
    this.gsapCtx?.revert();
  }

  private typeGreeting(text: string, index: number): void {
    if (index <= text.length) {
      this.displayedGreeting.set(text.slice(0, index));
      this.timeoutId = setTimeout(() => this.typeGreeting(text, index + 1), this.typingSpeed);
    } else {
      this.timeoutId = setTimeout(() => {
        this.namingStarted.set(true);
        this.typeName(0);
      }, this.namePause);
    }
  }

  private typeName(index: number): void {
    if (index <= this.fullName.length) {
      this.displayedName.set(this.fullName.slice(0, index));
      this.timeoutId = setTimeout(() => this.typeName(index + 1), this.typingSpeed);
    }
  }

  private scramble(el: HTMLElement, finalText: string, duration: number): void {
    const steps = 22;
    const intervalMs = duration / steps;
    let step = 0;

    if (this.scrambleId) clearInterval(this.scrambleId);

    this.scrambleId = setInterval(() => {
      const progress = step / steps;
      const revealed = Math.floor(progress * finalText.length);

      el.textContent = finalText
        .split('')
        .map((char, i) => {
          if (i < revealed) return char;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');

      step++;
      if (step > steps) {
        el.textContent = finalText;
        clearInterval(this.scrambleId!);
        this.scrambleId = null;
      }
    }, intervalMs);
  }

  scrollTo(id: SectionId): void {
    this.sectionNav.scrollToId(id);
  }
}
