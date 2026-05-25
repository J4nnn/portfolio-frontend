import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

function setNavigatorLanguage(lang: string): void {
  Object.defineProperty(navigator, 'language', { value: lang, configurable: true });
}

describe('I18nService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('uses saved localStorage preference when present (es)', () => {
    localStorage.setItem('lang-preference', 'es');
    setNavigatorLanguage('en-US');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('es');
  });

  it('uses saved localStorage preference when present (en)', () => {
    localStorage.setItem('lang-preference', 'en');
    setNavigatorLanguage('es-CO');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('en');
  });

  it('falls back to navigator.language when localStorage is empty (es)', () => {
    setNavigatorLanguage('es-CO');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('es');
  });

  it('falls back to English for non-es navigator languages', () => {
    setNavigatorLanguage('fr-FR');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('en');
  });

  it('ignores invalid localStorage values', () => {
    localStorage.setItem('lang-preference', 'pt');
    setNavigatorLanguage('en-US');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('en');
  });

  it('toggle flips between en and es', () => {
    setNavigatorLanguage('en-US');
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(I18nService);
    expect(svc.currentLang()).toBe('en');
    svc.toggle();
    expect(svc.currentLang()).toBe('es');
    svc.toggle();
    expect(svc.currentLang()).toBe('en');
  });
});
