import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { Experience, EXPERIENCE_ENTRIES, formatTimelineDate } from './experience';
import { I18nService } from '../../core/i18n.service';
import { prefersReducedMotion } from '../../core/animations';

describe('Experience', () => {
  let fixture: ComponentFixture<Experience>;
  let component: Experience;
  let i18n: I18nService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Experience],
    }).compileComponents();

    fixture = TestBed.createComponent(Experience);
    component = fixture.componentInstance;
    i18n = TestBed.inject(I18nService);
    i18n.setLang('en');
    fixture.detectChanges();
  });

  it('should create the experience component', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the entries in the intended order matching EXPERIENCE_ENTRIES', () => {
    const items = component.items();
    expect(items.length).toBe(EXPERIENCE_ENTRIES.length);
    expect(items.length).toBeGreaterThanOrEqual(3);

    for (let i = 0; i < items.length; i++) {
      expect(items[i].id).toBe(EXPERIENCE_ENTRIES[i].id);
      expect(items[i].start).toBe(EXPERIENCE_ENTRIES[i].start);
      expect(items[i].end).toBe(EXPERIENCE_ENTRIES[i].end);
    }
  });

  it('renders every timeline entry in the DOM with role, organization, date, and description', () => {
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll<HTMLLIElement>('.timeline-item');
    expect(items.length).toBe(EXPERIENCE_ENTRIES.length);

    const roles = Array.from(el.querySelectorAll('.timeline-role')).map((r) =>
      r.textContent?.trim(),
    );
    const orgs = Array.from(el.querySelectorAll('.timeline-org')).map((o) => o.textContent?.trim());
    const dates = Array.from(el.querySelectorAll('.timeline-date')).map((d) =>
      d.textContent?.trim(),
    );
    const descs = Array.from(el.querySelectorAll('.timeline-description')).map((d) =>
      d.textContent?.trim(),
    );

    for (let i = 0; i < EXPERIENCE_ENTRIES.length; i++) {
      expect(roles[i]).toBe(EXPERIENCE_ENTRIES[i].en.role);
      expect(orgs[i]).toBe(EXPERIENCE_ENTRIES[i].en.org);
      expect(descs[i]).toBe(EXPERIENCE_ENTRIES[i].en.description);
      expect(dates[i]).toContain('—');
    }
  });

  it('marks current roles clearly and formats dates with Present', () => {
    const items = component.items();
    const currentItems = items.filter((item) => item.current);
    expect(currentItems.length).toBeGreaterThan(0);

    for (const item of currentItems) {
      expect(item.dateRange).toContain('Present');
    }

    const pastItems = items.filter((item) => !item.current);
    expect(pastItems.length).toBeGreaterThan(0);
    for (const item of pastItems) {
      expect(item.dateRange).not.toContain('Present');
    }
  });

  it('updates localized content and date range when language toggles to Spanish', () => {
    i18n.setLang('es');
    fixture.detectChanges();

    const items = component.items();
    for (let i = 0; i < items.length; i++) {
      expect(items[i].role).toBe(EXPERIENCE_ENTRIES[i].es.role);
      expect(items[i].org).toBe(EXPERIENCE_ENTRIES[i].es.org);
      expect(items[i].description).toBe(EXPERIENCE_ENTRIES[i].es.description);
    }

    const currentItems = items.filter((item) => item.current);
    for (const item of currentItems) {
      expect(item.dateRange).toContain('Presente');
    }
  });

  it('formatTimelineDate formats YYYY-MM and YYYY correctly for both languages', () => {
    expect(formatTimelineDate('2024-03', 'en')).toBe('Mar 2024');
    expect(formatTimelineDate('2024', 'en')).toBe('2024');
    const esFormatted = formatTimelineDate('2024-03', 'es');
    expect(esFormatted.toLowerCase()).toContain('mar');
    expect(esFormatted).toContain('2024');
  });

  it('resolves view queries to native elements', () => {
    const h2Ref = component['h2Ref']();
    expect(h2Ref).toBeInstanceOf(ElementRef);
    expect(h2Ref?.nativeElement).toBeInstanceOf(HTMLElement);

    const itemsRef = component['itemsRef']();
    expect(itemsRef.length).toBe(EXPERIENCE_ENTRIES.length);
    for (const itemRef of itemsRef) {
      expect(itemRef).toBeInstanceOf(ElementRef);
      expect(itemRef.nativeElement).toBeInstanceOf(HTMLElement);
      expect(itemRef.nativeElement.tagName.toLowerCase()).toBe('li');
    }
  });

  it('cleans up animation context without error upon destroy', () => {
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

      const testFixture = TestBed.createComponent(Experience);
      const testComp = testFixture.componentInstance;
      testFixture.detectChanges();

      const h2 = testComp['h2Ref']()?.nativeElement;
      const firstItem = testComp['itemsRef']()[0]?.nativeElement;

      expect(h2?.style.opacity).not.toBe('0');
      expect(firstItem?.style.opacity).not.toBe('0');

      testFixture.destroy();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
