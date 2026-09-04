import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { of } from 'rxjs';
import { BlogPost as BlogPostModel, BlogPostMeta, BlogService } from '../../core/blog.service';
import { ARTICLE_JSONLD_ID, toBlogUrl } from '../../core/config';
import { BlogPost } from './blog-post';

// Regression coverage for the neighbouring-post bug (Improvements.md #29):
// prev/next must only ever be picked from posts sharing the current post's
// `lang`, never from the overall (mixed-language) posts list.
const POSTS: BlogPostMeta[] = [
  {
    slug: 'en-newest',
    title: 'EN newest',
    summary: '',
    publishedAt: '2024-03-01',
    tags: [],
    lang: 'en',
  },
  {
    slug: 'es-only',
    title: 'ES only',
    summary: '',
    publishedAt: '2024-02-15',
    tags: [],
    lang: 'es',
  },
  {
    slug: 'en-middle',
    title: 'EN middle',
    summary: '',
    publishedAt: '2024-02-01',
    tags: [],
    lang: 'en',
  },
  {
    slug: 'en-oldest',
    title: 'EN oldest',
    summary: '',
    publishedAt: '2024-01-01',
    tags: [],
    lang: 'en',
  },
];

function fullPost(meta: BlogPostMeta): BlogPostModel {
  return { ...meta, contentHtml: '<p>content</p>', readingTimeMinutes: 1 };
}

class BlogServiceStub {
  getPosts() {
    return of(POSTS);
  }
  getPostBySlug(slug: string) {
    const meta = POSTS.find((p) => p.slug === slug);
    return of(meta ? fullPost(meta) : null);
  }
}

function createComponent(slug: string): BlogPost {
  const paramMap = convertToParamMap({ slug });
  const routeStub = {
    paramMap: of(paramMap),
    snapshot: { paramMap },
  };

  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: 'server' }, // skip the browser-only focus side effect
      { provide: BlogService, useValue: new BlogServiceStub() },
      { provide: ActivatedRoute, useValue: routeStub },
    ],
  });

  return TestBed.createComponent(BlogPost).componentInstance;
}

// vm$ is built from synchronous (of()) sources, so a single subscription
// synchronously emits `loading` then the final status — take the last one.
function readyVm(slug: string) {
  const component = createComponent(slug);
  const emissions: Array<{ status: string; prev: BlogPostMeta | null; next: BlogPostMeta | null }> =
    [];
  component.vm$.subscribe((vm) => emissions.push(vm));
  return emissions[emissions.length - 1];
}

describe('BlogPost neighbouring-post logic', () => {
  it('only considers posts in the same language, never a mixed-language neighbour', () => {
    // es-only sits between en-newest and en-middle by publish date, but must
    // never appear as either EN post's prev/next.
    const vm = readyVm('en-newest');
    expect(vm.status).toBe('ready');
    expect(vm.prev?.slug).toBe('en-middle');
    expect(vm.next).toBeNull();
  });

  it('picks prev/next from the middle of the same-language list', () => {
    const vm = readyVm('en-middle');
    expect(vm.status).toBe('ready');
    expect(vm.prev?.slug).toBe('en-oldest');
    expect(vm.next?.slug).toBe('en-newest');
  });

  it('the newest post in its language has no next (nothing newer)', () => {
    const vm = readyVm('en-newest');
    expect(vm.next).toBeNull();
  });

  it('the oldest post in its language has no prev (nothing older)', () => {
    const vm = readyVm('en-oldest');
    expect(vm.prev).toBeNull();
    expect(vm.next?.slug).toBe('en-middle');
  });

  it('a post that is the only one in its language has neither prev nor next', () => {
    const vm = readyVm('es-only');
    expect(vm.status).toBe('ready');
    expect(vm.prev).toBeNull();
    expect(vm.next).toBeNull();
  });

  it('reports not_found for a slug that does not exist', () => {
    const vm = readyVm('does-not-exist');
    expect(vm.status).toBe('not_found');
    expect(vm.prev).toBeNull();
    expect(vm.next).toBeNull();
  });
});

describe('BlogPost SEO on blog host', () => {
  it('applies canonical, og:url, and JSON-LD using blogUrl', () => {
    const slug = 'en-newest';
    const component = createComponent(slug);
    const doc = TestBed.inject(DOCUMENT);
    const meta = TestBed.inject(Meta);

    component.vm$.subscribe();

    const expectedUrl = toBlogUrl(slug);
    expect(expectedUrl).toBe('https://blog.j4nn.dev/en-newest');

    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical).toBe(expectedUrl);

    const ogUrl = meta.getTag('property="og:url"')?.getAttribute('content');
    expect(ogUrl).toBe(expectedUrl);

    const script = doc.getElementById(ARTICLE_JSONLD_ID) as HTMLScriptElement | null;
    expect(script).not.toBeNull();
    const jsonLd = JSON.parse(script?.textContent ?? '{}') as {
      url?: string;
      mainEntityOfPage?: string;
    };
    expect(jsonLd.url).toBe(expectedUrl);
    expect(jsonLd.mainEntityOfPage).toBe(expectedUrl);
  });
});
