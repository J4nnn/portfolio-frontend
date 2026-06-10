import { DOCUMENT, Injectable, PLATFORM_ID, signal, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'theme-preference';
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly isDark = signal(this.document.documentElement.getAttribute('data-theme') === 'dark');

  constructor() {
    effect(() => {
      const dark = this.isDark();
      this.document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      if (this.isBrowser) localStorage.setItem(this.storageKey, dark ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.isDark.update((v) => !v);
  }
}
