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
    ScrollTrigger.create({ trigger: scope, start, once: true, onEnter: build });
  }, scope);
}
