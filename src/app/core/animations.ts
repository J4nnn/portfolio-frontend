import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function prefersReducedMotion(): boolean {
  // Also true during prerendering: the server must never start animations,
  // and every animation entry point already early-returns on this check.
  return (
    typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function animateOnScroll(
  scope: HTMLElement,
  build: () => void,
  start = 'top 78%',
): gsap.Context {
  return gsap.context(() => {
    let built = false;
    const runOnce = () => {
      if (built) return;
      built = true;
      build();
    };

    const trigger = ScrollTrigger.create({ trigger: scope, start, once: true, onEnter: runOnce });

    // `onEnter` only fires when the start line is *crossed*. Landing on a deep link such as
    // /#contact scrolls the page before the trigger exists, so the last section is already past
    // its start and nothing ever reveals it — leaving whatever the caller hid with `gsap.set`
    // invisible for good. Reveal immediately when we are already past the start.
    const revealIfAlreadyPast = () => {
      if (!built && (trigger.progress > 0 || window.scrollY >= trigger.start)) runOnce();
    };

    revealIfAlreadyPast();

    // Layout settles after this runs: fonts swap in and the async GitHub/Codewars cards change
    // the page height, which moves every trigger below them. Re-check once the next frame has
    // laid out, and again on `load`, so a stale start position cannot strand a section.
    const raf = requestAnimationFrame(revealIfAlreadyPast);
    const watchesLoad = document.readyState !== 'complete';
    if (watchesLoad) {
      window.addEventListener('load', revealIfAlreadyPast, { once: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      if (watchesLoad) {
        window.removeEventListener('load', revealIfAlreadyPast);
      }
    };
  }, scope);
}
