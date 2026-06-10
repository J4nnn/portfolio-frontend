import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Observable, of } from 'rxjs';
import { map, shareReplay, switchMap } from 'rxjs/operators';
import { AppLang } from './translations';

export interface BlogPostMeta {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  tags: string[];
  lang: AppLang;
  /** Site-relative path, e.g. "/blog/covers/my-post.webp". Falls back to the hero image. */
  coverImage?: string;
  /** Slug of the same article in the other language. */
  translationSlug?: string;
}

export interface BlogPost extends BlogPostMeta {
  contentHtml: string;
  readingTimeMinutes: number;
}

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly http = inject(HttpClient);
  private readonly indexUrl = '/blog/index.json';

  private readonly posts$ = this.http.get<BlogPostMeta[]>(this.indexUrl).pipe(
    map((posts) =>
      [...posts].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      ),
    ),
    shareReplay(1),
  );

  getPosts(): Observable<BlogPostMeta[]> {
    return this.posts$;
  }

  getPostsByLang(lang: AppLang): Observable<BlogPostMeta[]> {
    return this.getPosts().pipe(map((posts) => posts.filter((post) => post.lang === lang)));
  }

  getPostBySlug(slug: string): Observable<BlogPost | null> {
    return this.getPosts().pipe(
      map((posts) => posts.find((post) => post.slug === slug) ?? null),
      switchMap((meta) => {
        if (!meta) return of(null);
        return this.http.get(`/blog/posts/${meta.slug}.md`, { responseType: 'text' }).pipe(
          map((markdown) => {
            const contentMarkdown = this.stripLeadingH1(markdown);
            return {
              ...meta,
              contentHtml: this.renderMarkdown(contentMarkdown),
              readingTimeMinutes: this.estimateReadingTime(contentMarkdown),
            };
          }),
        );
      }),
    );
  }

  private renderMarkdown(markdown: string): string {
    const rendered = marked.parse(markdown, { async: false }) as string;
    // DOMPurify needs a real DOM. During prerendering it is unsupported;
    // content is trusted (own repo) and Angular's [innerHTML] sanitizer
    // still applies as the safety net.
    return DOMPurify.isSupported ? DOMPurify.sanitize(rendered) : rendered;
  }

  private estimateReadingTime(markdown: string): number {
    const text = markdown.replace(/[#_*`~>-]/g, ' ');
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
  }

  private stripLeadingH1(markdown: string): string {
    return markdown.replace(/^\s*#\s+.+\r?\n+/, '');
  }
}
