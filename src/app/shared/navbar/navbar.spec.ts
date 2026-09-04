import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Navbar } from './navbar';
import { SITE_CONFIG } from '../../core/config';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;
  let component: Navbar;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([
          { path: '', component: Navbar },
          { path: 'blog', component: Navbar },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
  });

  it('creates the component', () => {
    expect(component).toBeTruthy();
  });

  describe('on the main site', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('renders the blog entry as a cross-host anchor with href to blogUrl', () => {
      const el = fixture.nativeElement as HTMLElement;
      const blogLink = el.querySelector<HTMLAnchorElement>(
        '.nav-link[href="' + SITE_CONFIG.blogUrl + '"]',
      );
      expect(blogLink).not.toBeNull();
      expect(blogLink?.getAttribute('routerLink')).toBeNull();
      expect(blogLink?.getAttribute('ng-reflect-router-link')).toBeNull();
    });

    it('renders the mobile blog entry as a cross-host anchor with href to blogUrl', () => {
      const el = fixture.nativeElement as HTMLElement;
      const mobileLink = el.querySelector<HTMLAnchorElement>(
        '.blog-mobile-link[href="' + SITE_CONFIG.blogUrl + '"]',
      );
      expect(mobileLink).not.toBeNull();
      expect(mobileLink?.getAttribute('routerLink')).toBeNull();
    });

    it('renders internal section navigation links with routerLink="/"', () => {
      const el = fixture.nativeElement as HTMLElement;
      const brand = el.querySelector<HTMLAnchorElement>('.brand');
      expect(
        brand?.getAttribute('ng-reflect-router-link') ?? brand?.getAttribute('routerLink'),
      ).toBe('/');
    });
  });

  describe('on the blog host', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/blog');
      fixture.detectChanges();
    });

    it('detects blog mode via isBlog computed signal', () => {
      expect(component.isBlog()).toBe(true);
    });

    it('renders section links as absolute anchors to the main site', () => {
      const el = fixture.nativeElement as HTMLElement;
      const brand = el.querySelector<HTMLAnchorElement>('.brand');
      expect(brand?.getAttribute('href')).toBe(`${SITE_CONFIG.siteUrl}/#hero`);

      const aboutLink = el.querySelector<HTMLAnchorElement>(
        'a[href="' + SITE_CONFIG.siteUrl + '/#about"]',
      );
      expect(aboutLink).not.toBeNull();
      expect(aboutLink?.textContent?.trim()).toBe(component.t().navbar.about);
    });

    it('renders blog link with routerLink="/" on the blog host', () => {
      const el = fixture.nativeElement as HTMLElement;
      const blogNavLinks = el.querySelectorAll<HTMLAnchorElement>('.nav-link');
      const blogLink = Array.from(blogNavLinks).find(
        (a) => a.textContent?.trim() === component.t().navbar.blog,
      );
      expect(blogLink).toBeDefined();
      expect(
        blogLink?.getAttribute('ng-reflect-router-link') ?? blogLink?.getAttribute('routerLink'),
      ).toBe('/');
    });

    it('reactively updates isBlog when navigating between routes', async () => {
      expect(component.isBlog()).toBe(true);
      await router.navigateByUrl('/');
      expect(component.isBlog()).toBe(false);
      await router.navigateByUrl('/blog');
      expect(component.isBlog()).toBe(true);
    });
  });
});
