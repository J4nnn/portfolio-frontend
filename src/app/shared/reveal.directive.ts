import { afterNextRender, Directive, ElementRef, inject, input } from '@angular/core';

// RevealDirective — scroll-triggered entrance animation.
//
// Usage in a template:
//   <div appReveal>...</div>                    ← fades in when scrolled into view
//   <li appReveal [delay]="i * 80">...</li>     ← same, with a stagger delay (ms)
//
// How it works:
//   1. The host element gets class "reveal" via the host binding → starts hidden
//      (opacity: 0, translateY) via CSS in styles.scss.
//   2. afterNextRender sets up an IntersectionObserver in the browser only
//      (SSR-safe — afterNextRender never runs on the server).
//   3. When the element enters the viewport, the observer adds "revealed" →
//      the CSS transition plays and the element fades + slides into place.
//   4. The observer disconnects after the first trigger (one-shot animation).

@Directive({
  selector: '[appReveal]',
  // host adds "reveal" to the element's class list declaratively.
  // This is the Angular 21 equivalent of @HostBinding('class.reveal').
  host: { class: 'reveal' },
})
export class RevealDirective {
  // input() creates a signal-based input (Angular 17+ API).
  // Default of 0 means no delay — elements reveal immediately when in view.
  // Pass a value in ms to stagger groups of cards: [delay]="i * 80"
  readonly delay = input(0);

  private readonly el = inject(ElementRef<HTMLElement>);

  constructor() {
    // afterNextRender only executes in the browser, never during SSR.
    // This is the safe replacement for ngAfterViewInit + isPlatformBrowser checks.
    afterNextRender(() => {
      const el = this.el.nativeElement;

      // Apply the transition delay from the input signal.
      // We set it here (not in CSS) so each element can have its own delay.
      if (this.delay() > 0) {
        el.style.transitionDelay = `${this.delay()}ms`;
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            // Add "revealed" → CSS transitions opacity and translateY to their
            // normal values. The animation plays once and the observer stops.
            el.classList.add('revealed');
            observer.disconnect();
          }
        },
        // threshold: 0.12 = trigger when 12% of the element is visible.
        // Low enough to catch most elements, high enough to avoid early triggers.
        { threshold: 0.12 },
      );

      observer.observe(el);
    });
  }
}
