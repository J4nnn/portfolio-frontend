import { Injectable, computed, effect, signal } from '@angular/core';
import { AppLang, translations } from './translations';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'lang-preference';
  private readonly lang = signal<AppLang>(this.resolveInitialLang());
  readonly currentLang = this.lang.asReadonly();

  readonly t = computed(() => translations[this.lang()]);

  constructor() {
    effect(() => {
      const l = this.lang();
      document.documentElement.lang = l;
      localStorage.setItem(this.storageKey, l);
    });
  }

  setLang(lang: AppLang): void {
    this.lang.set(lang);
  }

  toggle(): void {
    this.lang.update((l) => (l === 'en' ? 'es' : 'en'));
  }

  private resolveInitialLang(): AppLang {
    const saved = localStorage.getItem(this.storageKey);
    if (saved === 'en' || saved === 'es') return saved;
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
}
