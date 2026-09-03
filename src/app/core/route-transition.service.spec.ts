import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationStart,
  Router,
  type Event as RouterEvent,
} from '@angular/router';
import { Subject } from 'rxjs';
import { RouteTransitionService } from './route-transition.service';

/** Minimal Router stand-in: a controllable `events` stream plus the current `url`. */
function createRouterStub(initialUrl: string) {
  return {
    url: initialUrl,
    events: new Subject<RouterEvent>(),
  };
}

describe('RouteTransitionService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('in the browser', () => {
    let router: ReturnType<typeof createRouterStub>;
    let svc: RouteTransitionService;

    beforeEach(() => {
      vi.useFakeTimers();
      router = createRouterStub('/');
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'browser' },
          { provide: Router, useValue: router },
        ],
      });
      svc = TestBed.inject(RouteTransitionService);
    });

    it('starts inactive', () => {
      expect(svc.active()).toBe(false);
    });

    it('ignores fragment-only navigation (same path)', () => {
      router.url = '/';
      router.events.next(new NavigationStart(1, '/#about'));
      expect(svc.active()).toBe(false);
    });

    it('activates on a real path change', () => {
      router.url = '/';
      router.events.next(new NavigationStart(1, '/blog'));
      expect(svc.active()).toBe(true);
    });

    it('stays active until the minimum-visible timer elapses, then clears', () => {
      router.url = '/';
      router.events.next(new NavigationStart(1, '/blog'));
      router.events.next(new NavigationEnd(1, '/blog', '/blog'));
      expect(svc.active()).toBe(true);

      vi.advanceTimersByTime(319);
      expect(svc.active()).toBe(true);

      vi.advanceTimersByTime(1);
      expect(svc.active()).toBe(false);
    });

    it('ignores a finish event for a superseded (stale) navigation id', () => {
      router.url = '/';
      router.events.next(new NavigationStart(1, '/blog'));
      router.events.next(new NavigationStart(2, '/about'));
      // The first navigation's NavigationEnd arrives after being superseded.
      router.events.next(new NavigationEnd(1, '/blog', '/blog'));

      vi.advanceTimersByTime(1000);
      // No hide was scheduled for the stale id, so the overlay is still up.
      expect(svc.active()).toBe(true);

      router.events.next(new NavigationEnd(2, '/about', '/about'));
      vi.advanceTimersByTime(320);
      expect(svc.active()).toBe(false);
    });

    it('treats NavigationCancel as a finish event too', () => {
      router.url = '/';
      router.events.next(new NavigationStart(1, '/blog'));
      router.events.next(new NavigationCancel(1, '/blog', 'cancelled'));

      vi.advanceTimersByTime(320);
      expect(svc.active()).toBe(false);
    });
  });

  describe('on the server', () => {
    it('never subscribes, so active stays false regardless of router events', () => {
      const router = createRouterStub('/');
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: Router, useValue: router },
        ],
      });
      const svc = TestBed.inject(RouteTransitionService);

      router.events.next(new NavigationStart(1, '/blog'));
      expect(svc.active()).toBe(false);
    });
  });
});
