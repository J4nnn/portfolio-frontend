import { Component, inject, ElementRef, AfterViewInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

@Component({
  selector: 'app-about',
  imports: [MatIconModule],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About implements AfterViewInit {
  readonly t = inject(I18nService).t;
  private readonly el = inject(ElementRef<HTMLElement>);

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = root.querySelector('h2');
    const paragraphs = root.querySelectorAll('p');

    gsap.set(h2, { opacity: 0, x: -44 });
    gsap.set(paragraphs, { opacity: 0, y: 28 });

    ScrollTrigger.create({
      trigger: root,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.timeline()
          .to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
          .to(paragraphs, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', stagger: 0.2 }, '-=0.45');
      },
    });
  }
}
