import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { Contact } from './contact';
import { SITE_CONFIG } from '../../core/config';
import { prefersReducedMotion } from '../../core/animations';

describe('Contact', () => {
  let fixture: ComponentFixture<Contact>;
  let component: Contact;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }, 30000);

  it('should create the contact component', () => {
    expect(component).toBeTruthy();
  });

  it('resolves view queries as native elements (regression test for MatAnchor ElementRef query bug)', () => {
    // h2 and lead paragraph queries must resolve to HTMLElement
    const h2Ref = component['h2Ref']();
    const leadRef = component['leadRef']();
    expect(h2Ref).toBeInstanceOf(ElementRef);
    expect(h2Ref?.nativeElement).toBeInstanceOf(HTMLElement);
    expect(leadRef).toBeInstanceOf(ElementRef);
    expect(leadRef?.nativeElement).toBeInstanceOf(HTMLElement);

    // Each contactLink sits on <a mat-stroked-button>.
    // Without `{ read: ElementRef }`, Angular resolves to MatAnchor (component instance),
    // causing `.nativeElement` to be undefined and GSAP to crash.
    const linksRef = component['linksRef']();
    expect(linksRef.length).toBe(component.links.length);

    for (const linkRef of linksRef) {
      expect(linkRef).toBeInstanceOf(ElementRef);
      expect(linkRef.nativeElement).toBeInstanceOf(HTMLElement);
      expect(linkRef.nativeElement.tagName.toLowerCase()).toBe('a');
    }
  });

  it('renders all contact links with correct hrefs and attributes', () => {
    const el = fixture.nativeElement as HTMLElement;
    const links = el.querySelectorAll<HTMLAnchorElement>('.links a');
    expect(links.length).toBe(3);

    const hrefs = Array.from(links).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain(SITE_CONFIG.githubUrl);
    expect(hrefs).toContain(`mailto:${SITE_CONFIG.email}`);
    expect(hrefs).toContain(SITE_CONFIG.linkedinUrl);

    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
  });

  it('handles animation lifecycle without errors under default test environment', () => {
    // Under default test-setup.ts polyfill, matchMedia returns matches: false
    expect(prefersReducedMotion()).toBe(false);

    // Initial detectChanges ran ngAfterViewInit; verify component cleans up cleanly
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('skips animation and leaves content visible when prefersReducedMotion is true', () => {
    // Save the real function, not a wrapper that re-reads window.matchMedia — restoring such a
    // wrapper makes it call itself and any later matchMedia() recurses until the stack blows.
    const originalMatchMedia = window.matchMedia.bind(window);
    try {
      window.matchMedia = (query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      });

      expect(prefersReducedMotion()).toBe(true);

      const testFixture = TestBed.createComponent(Contact);
      const testComp = testFixture.componentInstance;
      testFixture.detectChanges();

      const h2 = testComp['h2Ref']()?.nativeElement;
      const lead = testComp['leadRef']()?.nativeElement;

      // When reduced motion is preferred, gsap.set({ opacity: 0 }) must NOT have been called
      expect(h2?.style.opacity).not.toBe('0');
      expect(lead?.style.opacity).not.toBe('0');

      testFixture.destroy();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
