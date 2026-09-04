import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { Navbar } from './shared/navbar/navbar';
import { Footer } from './shared/footer/footer';
import { RouteTransition } from './shared/route-transition/route-transition';
import { ARTICLE_JSONLD_ID, isBlogHost, SITE_CONFIG, toCanonicalUrl } from './core/config';
import { I18nService } from './core/i18n.service';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Footer, RouteTransition],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly t = inject(I18nService).t;

  constructor() {
    const meta = inject(Meta);
    const document = inject(DOCUMENT);
    inject(Router)
      .events.pipe(
        takeUntilDestroyed(),
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      )
      .subscribe((e) => {
        const path = e.urlAfterRedirects.split('#')[0].split('?')[0];
        // Blog pages own their meta tags (see BlogPost.applySeo and BlogList);
        // on the blog host or under /blog, never overwrite them with main-site defaults.
        const isBlog = typeof location !== 'undefined' && isBlogHost(location.hostname);
        if (isBlog || path.startsWith('/blog')) return;
        const pageUrl = toCanonicalUrl(path);
        meta.updateTag({ name: 'description', content: SITE_CONFIG.defaultDescription });
        meta.updateTag({ property: 'og:title', content: SITE_CONFIG.siteName });
        meta.updateTag({ property: 'og:description', content: SITE_CONFIG.defaultDescription });
        meta.updateTag({ property: 'og:type', content: 'website' });
        meta.updateTag({ property: 'og:url', content: pageUrl });
        const image = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`;
        meta.updateTag({ property: 'og:image', content: image });
        meta.updateTag({
          property: 'og:image:width',
          content: String(SITE_CONFIG.defaultOgImageWidth),
        });
        meta.updateTag({
          property: 'og:image:height',
          content: String(SITE_CONFIG.defaultOgImageHeight),
        });
        meta.updateTag({
          property: 'og:image:alt',
          content: `${SITE_CONFIG.siteName}'s site banner`,
        });
        meta.updateTag({ name: 'twitter:image', content: image });
        document.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl);
        // A blog post may have left its article structured-data script behind;
        // it doesn't apply outside /blog/ pages.
        document.getElementById(ARTICLE_JSONLD_ID)?.remove();
      });
  }
}
