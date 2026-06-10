import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AppLang, translations } from './translations';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'lang-preference';
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly lang = signal<AppLang>(this.resolveInitialLang());
  readonly currentLang = this.lang.asReadonly();

  readonly t = computed(() => translations[this.lang()]);

  constructor() {
    effect(() => {
      const l = this.lang();
      this.document.documentElement.lang = l;
      if (this.isBrowser) localStorage.setItem(this.storageKey, l);
    });
  }

  setLang(lang: AppLang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.update((l) => (l === 'en' ? 'es' : 'en'));
  }

  private resolveInitialLang(): AppLang {
    // Prerendered pages are generated in English; the browser applies the
    // visitor's preference at bootstrap.
    if (!this.isBrowser) return 'en';
    const saved = localStorage.getItem(this.storageKey);
    if (saved === 'en' || saved === 'es') return saved;
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
}
