import { AsyncPipe, DatePipe, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Meta, Title } from '@angular/platform-browser';
import { Observable, combineLatest, of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';
import { BlogPost as BlogPostModel, BlogPostMeta, BlogService } from '../../core/blog.service';
import { I18nService } from '../../core/i18n.service';
import { ARTICLE_JSONLD_ID, SITE_CONFIG, toBlogUrl } from '../../core/config';

interface BlogPostVm {
  status: 'loading' | 'ready' | 'not_found' | 'error';
  post: BlogPostModel | null;
  prev: BlogPostMeta | null;
  next: BlogPostMeta | null;
  translation: BlogPostMeta | null;
}

// Self-referential on purpose: each label is written in its target language.
const TRANSLATION_LINK_LABEL: Record<string, string> = {
  en: 'Read this post in English',
  es: 'Leer este artículo en español',
};

@Component({
  selector: 'app-blog-post',
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './blog-post.html',
  styleUrl: './blog-post.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogPost {
  private readonly route = inject(ActivatedRoute);
  private readonly blog = inject(BlogService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;

  translationLabel(lang: string): string {
    return TRANSLATION_LINK_LABEL[lang] ?? '';
  }

  readonly vm$: Observable<BlogPostVm> = this.route.paramMap.pipe(
    map((params) => params.get('slug')),
    switchMap((slug) => {
      const empty = { post: null, prev: null, next: null, translation: null };
      if (!slug) return of({ status: 'not_found' as const, ...empty });
      return combineLatest([this.blog.getPostBySlug(slug), this.blog.getPosts()]).pipe(
        map(([post, posts]) => {
          if (!post) return { status: 'not_found' as const, ...empty };
          const sameLang = posts.filter((p) => p.lang === post.lang);
          const i = sameLang.findIndex((p) => p.slug === slug);
          return {
            status: 'ready' as const,
            post,
            prev: i < sameLang.length - 1 ? sameLang[i + 1] : null,
            next: i > 0 ? sameLang[i - 1] : null,
            translation: post.translationSlug
              ? (posts.find((p) => p.slug === post.translationSlug) ?? null)
              : null,
          };
        }),
        startWith({ status: 'loading' as const, ...empty }),
        catchError((err) => {
          console.error('Blog post error:', err);
          return of({ status: 'error' as const, ...empty });
        }),
      );
    }),
    tap((vm) => {
      if (vm.status === 'ready' && vm.post) {
        this.applySeo(vm.post);
        if (this.isBrowser) {
          setTimeout(() => this.el.nativeElement.querySelector('article')?.focus(), 50);
        }
      }
      if (vm.status === 'not_found') this.title.setTitle(`${this.t().blog.title} | J4nn`);
    }),
  );

  private applySeo(post: BlogPostModel): void {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    const pageUrl = toBlogUrl(slug);
    const pageTitle = `${post.title} | J4nn`;
    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: post.summary });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: post.summary });
    this.meta.updateTag({ property: 'og:type', content: 'article' });
    this.meta.updateTag({ property: 'og:url', content: pageUrl });
    const image = `${SITE_CONFIG.siteUrl}${post.coverImage ?? SITE_CONFIG.defaultOgImage}`;
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    if (post.coverImage) {
      this.meta.updateTag({ property: 'og:image:alt', content: post.title });
    } else {
      // Only the generated fallback's dimensions are actually known.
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
    }
    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', pageUrl);
    this.applyJsonLd(post, pageUrl, image);
  }

  /** Injects or updates the article's TechArticle JSON-LD (same node id across posts). */
  private applyJsonLd(post: BlogPostModel, pageUrl: string, image: string): void {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: post.title,
      description: post.summary,
      datePublished: post.publishedAt,
      author: {
        '@type': 'Person',
        name: SITE_CONFIG.authorName,
        url: SITE_CONFIG.siteUrl,
      },
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      image,
      inLanguage: post.lang,
    };
    let script = this.document.getElementById(ARTICLE_JSONLD_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = ARTICLE_JSONLD_ID;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);
  }
}
