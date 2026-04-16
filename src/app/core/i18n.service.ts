import { Injectable, computed, signal } from '@angular/core';
import { translations } from './translations';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly lang = signal<'en' | 'es'>(this.detectLang());

  readonly t = computed(() => translations[this.lang()]);

  private detectLang(): 'en' | 'es' {
    const lang = navigator.language.toLowerCase();
    return lang.startsWith('es') ? 'es' : 'en';
  }
}
