import { TuiRoot } from '@taiga-ui/core';
import { Component, afterNextRender, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { ClockService } from './core/clock.service';
import { SITE_CONFIG } from './core/config';
import { I18nService } from './core/i18n.service';
import { SeoService } from './core/seo.service';
import { AppLang } from './core/translations';

/** Root shell: the GNOME terminal window (headerbar + scrollable terminal body). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, TuiRoot],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  readonly t = this.i18n.t;

  readonly title = `${SITE_CONFIG.handle}@${SITE_CONFIG.host}:~`;
  readonly otherLang = computed<AppLang>(() => (this.i18n.lang() === 'en' ? 'es' : 'en'));
  readonly otherLangPath = computed(() => this.i18n.pathFor(this.otherLang()));

  constructor() {
    inject(SeoService);
    const clock = inject(ClockService);
    afterNextRender(() => {
      clock.start();
      const redirect = this.i18n.preferredRedirect();
      if (redirect)
        void this.router.navigateByUrl(this.i18n.pathFor(redirect), { replaceUrl: true });
    });
  }

  switchLang(): void {
    this.i18n.rememberChoice(this.otherLang());
  }
}
