import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('reads initial isDark from the data-theme attribute (dark)', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ThemeService);
    expect(svc.isDark()).toBe(true);
  });

  it('reads initial isDark from the data-theme attribute (light)', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ThemeService);
    expect(svc.isDark()).toBe(false);
  });

  it('toggle flips isDark', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ThemeService);
    expect(svc.isDark()).toBe(false);
    svc.toggle();
    expect(svc.isDark()).toBe(true);
    svc.toggle();
    expect(svc.isDark()).toBe(false);
  });

  it('persists toggle changes to localStorage and the data-theme attribute', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ThemeService);
    svc.toggle();
    TestBed.flushEffects();
    expect(localStorage.getItem('theme-preference')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
