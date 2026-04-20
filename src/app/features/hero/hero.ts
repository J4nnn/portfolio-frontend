import { Component, OnInit, OnDestroy, AfterViewInit, signal, inject, ElementRef } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import gsap from 'gsap';

@Component({
  selector: 'app-hero',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero implements OnInit, OnDestroy, AfterViewInit {
  readonly t = inject(I18nService).t;
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly fullName = 'Janer Vega';
  private readonly typingSpeed = 100;
  private readonly startDelay = 800;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  displayedName = signal('');

  ngOnInit(): void {
    this.timeoutId = setTimeout(() => this.type(0), this.startDelay);
  }

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const portrait = root.querySelector('.portrait') as HTMLElement;
    const h1 = root.querySelector('h1') as HTMLElement;
    const subtitle = root.querySelector('.subtitle') as HTMLElement;
    const actions = root.querySelector('.actions') as HTMLElement;

    gsap.set(portrait, { opacity: 0, scale: 0.88, y: 24 });
    gsap.set(h1, { opacity: 0, y: 36 });
    gsap.set(subtitle, { opacity: 0, y: 20 });
    gsap.set(actions, { opacity: 0, y: 16 });

    const tl = gsap.timeline({ delay: 0.15 });

    tl.to(portrait, { opacity: 1, scale: 1, y: 0, duration: 1.5, ease: 'expo.out' }, 0)
      .to(h1,       { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out' }, 0.2)
      .to(subtitle, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 0.5)
      .to(actions,  { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.7)
      .then(() => {
        gsap.to(portrait, {
          y: -14,
          duration: 3.8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
  }

  ngOnDestroy(): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    gsap.killTweensOf(this.el.nativeElement.querySelector('.portrait'));
  }

  private type(index: number): void {
    if (index <= this.fullName.length) {
      this.displayedName.set(this.fullName.slice(0, index));
      this.timeoutId = setTimeout(() => this.type(index + 1), this.typingSpeed);
    }
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
