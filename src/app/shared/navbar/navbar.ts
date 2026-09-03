import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { prefersReducedMotion } from '../../core/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { ThemeService } from '../../core/theme.service';
import { SectionId, SectionNavService } from '../../core/section-nav.service';
import gsap from 'gsap';

function pathOf(url: string): string {
  return url.split('#')[0].split('?')[0];
}

@Component({
  selector: 'app-navbar',
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Navbar implements AfterViewInit {
  readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;
  readonly theme = inject(ThemeService);
  readonly sectionNav = inject(SectionNavService);
  private readonly router = inject(Router);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  // Home is a single-page layout addressed by fragment (routerLink="/" with
  // different `fragment`s), so this must come from Router events, not
  // routerLinkActive — the path never changes between section links.
  readonly isHome = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => pathOf(e.urlAfterRedirects) === '/'),
    ),
    { initialValue: pathOf(this.router.url) === '/' },
  );

  isSectionActive(id: SectionId): boolean {
    return this.isHome() && this.sectionNav.activeId() === id;
  }

  ngAfterViewInit(): void {
    if (prefersReducedMotion()) return;
    gsap.from(this.el.nativeElement, {
      y: -72,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: 0.05,
      clearProps: 'transform,opacity',
    });
  }
}
