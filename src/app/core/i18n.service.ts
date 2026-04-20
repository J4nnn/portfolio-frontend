import { Injectable, computed, effect, signal } from '@angular/core';
import { AppLang, translations } from './translations';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly lang = signal<AppLang>(this.detectLang());
  readonly currentLang = this.lang.asReadonly();

  readonly t = computed(() => translations[this.lang()]);

  constructor() {
    effect(() => {
      document.documentElement.lang = this.lang();
    });
  }

  private detectLang(): AppLang {
    const lang = navigator.language.toLowerCase();
    return lang.startsWith('es') ? 'es' : 'en';
  }
}
