import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
