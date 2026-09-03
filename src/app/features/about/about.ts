import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { animateOnScroll, prefersReducedMotion } from '../../core/animations';
import gsap from 'gsap';

@Component({
  selector: 'app-about',
  imports: [MatIconModule],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About implements AfterViewInit, OnDestroy {
  readonly t = inject(I18nService).t;
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly paragraphsRef = viewChildren<ElementRef<HTMLElement>>('para');
  private ctx: gsap.Context | null = null;

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = this.h2Ref()?.nativeElement;
    const paragraphs = this.paragraphsRef().map((p) => p.nativeElement);

    if (prefersReducedMotion() || !h2 || paragraphs.length === 0) return;

    gsap.set(h2, { opacity: 0, x: -44 });
    gsap.set(paragraphs, { opacity: 0, y: 28 });

    this.ctx = animateOnScroll(root, () => {
      gsap
        .timeline()
        .to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
        .to(
          paragraphs,
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', stagger: 0.2 },
          '-=0.45',
        );
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
