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
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { animateOnScroll, prefersReducedMotion } from '../../core/animations';
import { SITE_CONFIG } from '../../core/config';
import gsap from 'gsap';

interface ContactLink {
  label: string;
  icon: string;
  href: string;
}

@Component({
  selector: 'app-contact',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact implements AfterViewInit, OnDestroy {
  readonly t = inject(I18nService).t;
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly leadRef = viewChild<ElementRef<HTMLElement>>('leadPara');
  private readonly linksRef = viewChildren<ElementRef<HTMLElement>>('contactLink');
  private ctx: gsap.Context | null = null;

  readonly links: ReadonlyArray<ContactLink> = [
    { label: 'GitHub', icon: 'code', href: SITE_CONFIG.githubUrl },
    { label: 'Email', icon: 'alternate_email', href: `mailto:${SITE_CONFIG.email}` },
    { label: 'LinkedIn', icon: 'badge', href: SITE_CONFIG.linkedinUrl },
  ];

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = this.h2Ref()?.nativeElement;
    const lead = this.leadRef()?.nativeElement;
    const linkEls = this.linksRef().map((l) => l.nativeElement);

    if (prefersReducedMotion() || !h2 || !lead || linkEls.length === 0) return;

    gsap.set([h2, lead], { opacity: 0, y: 28 });
    gsap.set(linkEls, { opacity: 0, scale: 0.82, y: 18 });

    this.ctx = animateOnScroll(root, () => {
      gsap
        .timeline()
        .to([h2, lead], { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.14 })
        .to(
          linkEls,
          { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.6)', stagger: 0.1 },
          '-=0.25',
        );
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
