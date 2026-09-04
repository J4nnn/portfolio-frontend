import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { BlogList } from './blog-list';
import { BlogService } from '../../core/blog.service';
import { I18nService } from '../../core/i18n.service';
import { ARTICLE_JSONLD_ID, SITE_CONFIG, toBlogUrl } from '../../core/config';
import { of } from 'rxjs';

describe('BlogList', () => {
  let fixture: ComponentFixture<BlogList>;
  let component: BlogList;
  let title: Title;
  let meta: Meta;
  let doc: Document;
  let i18n: I18nService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogList],
      providers: [
        provideRouter([]),
        {
          provide: BlogService,
          useValue: {
            getPosts: () => of([]),
            getPostsByLang: () => of([]),
          },
        },
      ],
    }).compileComponents();

    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
    doc = TestBed.inject(DOCUMENT);
    i18n = TestBed.inject(I18nService);
    i18n.setLang('en');

    // Simulate leftover article JSON-LD script from a previous blog post navigation
    const leftoverScript = doc.createElement('script');
    leftoverScript.id = ARTICLE_JSONLD_ID;
    leftoverScript.type = 'application/ld+json';
    leftoverScript.textContent = '{}';
    doc.head.appendChild(leftoverScript);

    fixture = TestBed.createComponent(BlogList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  it('sets complete SEO and social meta tags for the blog list', () => {
    const expectedUrl = toBlogUrl();
    const expectedTitle = `${component.t().blog.title} | J4nn`;
    const expectedDesc = component.t().blog.subtitle;

    expect(title.getTitle()).toBe(expectedTitle);
    expect(meta.getTag('name="description"')?.getAttribute('content')).toBe(expectedDesc);
    expect(meta.getTag('property="og:title"')?.getAttribute('content')).toBe(expectedTitle);
    expect(meta.getTag('property="og:description"')?.getAttribute('content')).toBe(expectedDesc);
    expect(meta.getTag('property="og:type"')?.getAttribute('content')).toBe('website');
    expect(meta.getTag('property="og:url"')?.getAttribute('content')).toBe(expectedUrl);

    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    expect(canonical).toBe(expectedUrl);

    const expectedImage = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`;
    expect(meta.getTag('property="og:image"')?.getAttribute('content')).toBe(expectedImage);
    expect(meta.getTag('name="twitter:image"')?.getAttribute('content')).toBe(expectedImage);
  });

  it('removes stale article JSON-LD script from previous post views', () => {
    expect(doc.getElementById(ARTICLE_JSONLD_ID)).toBeNull();
  });

  it('updates title and description when language toggles', () => {
    i18n.setLang('es');
    TestBed.flushEffects();

    const expectedTitle = `${component.t().blog.title} | J4nn`;
    const expectedDesc = component.t().blog.subtitle;

    expect(title.getTitle()).toBe(expectedTitle);
    expect(meta.getTag('name="description"')?.getAttribute('content')).toBe(expectedDesc);
    expect(meta.getTag('property="og:title"')?.getAttribute('content')).toBe(expectedTitle);
    expect(meta.getTag('property="og:description"')?.getAttribute('content')).toBe(expectedDesc);
  });
});
