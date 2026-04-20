import { Directive, ElementRef, OnInit, OnDestroy, inject } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Directive({ selector: '[fadeIn]' })
export class FadeIn implements OnInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private trigger: ScrollTrigger | null = null;

  ngOnInit(): void {
    const el = this.el.nativeElement;
    const children = Array.from(el.children) as HTMLElement[];
    const targets = children.length > 1 ? children : [el];

    gsap.set(targets, { opacity: 0, y: 40 });

    this.trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      once: true,
      onEnter: () => {
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.14,
        });
      },
    });
  }

  ngOnDestroy(): void {
    this.trigger?.kill();
  }
}
