import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { prefersReducedMotion } from '../../core/animations';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { ThemeService } from '../../core/theme.service';
import gsap from 'gsap';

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
  private readonly el = inject(ElementRef<HTMLElement>);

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
