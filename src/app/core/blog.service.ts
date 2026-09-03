import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import cpp from 'highlight.js/lib/languages/cpp';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import scss from 'highlight.js/lib/languages/scss';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import { Observable, of } from 'rxjs';
import { map, shareReplay, switchMap } from 'rxjs/operators';
import { AppLang } from './translations';

// Only the languages this blog actually fences code in — importing the full
// highlight.js bundle (~1MB) instead of registering languages individually
// against the `core` build would blow up the initial chunk for a feature
// that only matters once a blog post is opened.
hljs.registerLanguage('typescript', typescript); // + ts, tsx, mts, cts aliases
hljs.registerLanguage('javascript', javascript); // + js, jsx, mjs, cjs aliases
hljs.registerLanguage('bash', bash); // + sh, zsh aliases
hljs.registerLanguage('cpp', cpp); // + cc, c++, h++, ... aliases
hljs.registerLanguage('python', python); // + py aliases
hljs.registerLanguage('xml', xml); // + html, svg, ... aliases (covers HTML)
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json); // + jsonc, json5 aliases

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Registered once at module scope — calling marked.use() per render would
// stack a duplicate extension on every call.
marked.use(
  markedHighlight({
    highlight(code, lang) {
      // Unregistered/absent language (or a typo in the fence info string)
      // falls back to escaped plaintext instead of throwing.
      if (!lang || !hljs.getLanguage(lang)) return escapeHtml(code);
      return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
    },
  }),
);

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
