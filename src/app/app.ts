import { Component, afterNextRender, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { TuiRoot } from '@taiga-ui/core';
import { I18nService } from './core/i18n.service';
import { SeoService } from './core/seo.service';
import { Footer } from './shared/footer/footer';
import { Header } from './shared/header/header';

/** Root shell: Taiga root, sticky header, routed page, footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TuiRoot, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  constructor() {
    inject(SeoService);
    const i18n = inject(I18nService);
    const router = inject(Router);
    afterNextRender(() => {
      const redirect = i18n.preferredRedirect();
      if (!redirect) return;
      const { queryParams, fragment } = router.parseUrl(router.url);
      void router.navigate([i18n.pathFor(redirect)], {
        queryParams,
        fragment: fragment ?? undefined,
        replaceUrl: true,
      });
    });
  }
}
