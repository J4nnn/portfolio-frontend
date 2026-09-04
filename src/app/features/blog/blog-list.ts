import { AsyncPipe, DatePipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Meta, Title } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { toObservable } from '@angular/core/rxjs-interop';
import { BlogPostMeta, BlogService } from '../../core/blog.service';
import { I18nService } from '../../core/i18n.service';
import { ARTICLE_JSONLD_ID, SITE_CONFIG, toBlogUrl } from '../../core/config';

interface BlogListVm {
  status: 'loading' | 'ready' | 'error';
  posts: BlogPostMeta[];
}

@Component({
  selector: 'app-blog-list',
  imports: [AsyncPipe, DatePipe, RouterLink, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './blog-list.html',
  styleUrl: './blog-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogList {
  private readonly blog = inject(BlogService);
  private readonly i18n = inject(I18nService);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);
  readonly t = this.i18n.t;

  constructor() {
    effect(() => {
      const pageTitle = `${this.t().blog.title} | J4nn`;
      const description = this.t().blog.subtitle;
      const blogUrl = toBlogUrl();

      this.title.setTitle(pageTitle);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:title', content: pageTitle });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ property: 'og:type', content: 'website' });
      this.meta.updateTag({ property: 'og:url', content: blogUrl });

      const image = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`;
      this.meta.updateTag({ property: 'og:image', content: image });
      this.meta.updateTag({ name: 'twitter:image', content: image });
      this.meta.updateTag({
        property: 'og:image:width',
        content: String(SITE_CONFIG.defaultOgImageWidth),
      });
      this.meta.updateTag({
        property: 'og:image:height',
        content: String(SITE_CONFIG.defaultOgImageHeight),
      });
      this.meta.updateTag({
        property: 'og:image:alt',
        content: `${SITE_CONFIG.siteName}'s site banner`,
      });

      let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = this.document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        this.document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', blogUrl);

      this.document.getElementById(ARTICLE_JSONLD_ID)?.remove();
    });
  }

  readonly vm$: Observable<BlogListVm> = toObservable(this.i18n.currentLang).pipe(
    switchMap((lang) =>
      this.blog.getPostsByLang(lang).pipe(
        switchMap((posts) => (posts.length > 0 ? of(posts) : this.blog.getPosts())),
        map((posts) => ({ status: 'ready' as const, posts })),
        startWith({ status: 'loading' as const, posts: [] as BlogPostMeta[] }),
        catchError((err) => {
          console.error('Blog list error:', err);
          return of({ status: 'error' as const, posts: [] as BlogPostMeta[] });
        }),
      ),
    ),
  );
}
