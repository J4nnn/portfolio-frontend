import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SectionId, SectionNavService } from './section-nav.service';

describe('SectionNavService', () => {
  describe('in the browser', () => {
    let svc: SectionNavService;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
      });
      svc = TestBed.inject(SectionNavService);
    });

    it('does not throw when scrolling to an id with no matching element in the DOM', () => {
      expect(() => svc.scrollToId('unknown-section' as SectionId)).not.toThrow();
    });

    it('scrolls the matching element into view when it exists', () => {
      const el = document.createElement('div');
      el.id = 'about';
      const scrollIntoView = vi.fn();
      el.scrollIntoView = scrollIntoView;
      document.body.appendChild(el);

      svc.scrollToId('about');

      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
      document.body.removeChild(el);
    });

    it('activeId tracks activeIndex', () => {
      expect(svc.activeId()).toBe('hero');
      svc.activeIndex.set(1);
      expect(svc.activeId()).toBe('about');
      svc.activeIndex.set(2);
      expect(svc.activeId()).toBe('experience');
    });
  });

  describe('on the server', () => {
    it('guards scrollToId and never touches the document', () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const svc = TestBed.inject(SectionNavService);
      const getElementById = vi.spyOn(document, 'getElementById');

      expect(() => svc.scrollToId('about')).not.toThrow();
      expect(getElementById).not.toHaveBeenCalled();

      getElementById.mockRestore();
    });

    it('guards init and never constructs an IntersectionObserver', () => {
      TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
      const svc = TestBed.inject(SectionNavService);

      expect(() => svc.init()).not.toThrow();
      expect(svc.activeIndex()).toBe(0);
    });
  });
});
