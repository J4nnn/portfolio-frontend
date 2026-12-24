import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * Fades the host's `.section` in the first time it scrolls into view (styles in
 * styles.scss, "Section entrance").
 *
 * Progressive enhancement: the hidden state is a class added here, in the browser
 * after the first render, so the prerendered HTML and visitors without JS see
 * every section. Nothing happens when the visitor prefers reduced motion, when
 * IntersectionObserver is missing, or when the host is already on screen or above
 * it (no flash for content the visitor is looking at).
 */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender({
      earlyRead: () => {
        const view = host.ownerDocument.defaultView;
        if (
          !view ||
          typeof view.IntersectionObserver !== 'function' ||
          view.matchMedia('(prefers-reduced-motion: reduce)').matches ||
          host.getBoundingClientRect().top < view.innerHeight
        ) {
          return null;
        }
        return view;
      },
      write: (view) => {
        if (!view) return;

        host.classList.add('reveal');

        const reveal = (): void => {
          host.classList.add('reveal--visible');
          observer.disconnect();
          host.removeEventListener('focusin', reveal);
        };

        const observer = new view.IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              reveal();
            }
          },
          // Start once the section is a little way into the viewport.
          { rootMargin: '0px 0px -10% 0px' },
        );
        observer.observe(host);
        host.addEventListener('focusin', reveal, { once: true });
        destroyRef.onDestroy(() => {
          observer.disconnect();
          host.removeEventListener('focusin', reveal);
        });
      },
    });
  }
}
