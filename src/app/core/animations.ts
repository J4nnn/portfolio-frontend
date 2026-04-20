import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function animateOnScroll(
  scope: HTMLElement,
  build: () => void,
  start = 'top 78%',
): gsap.Context {
  return gsap.context(() => {
    ScrollTrigger.create({ trigger: scope, start, once: true, onEnter: build });
  }, scope);
}
