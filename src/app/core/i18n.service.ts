import { DOCUMENT, Injectable, PLATFORM_ID, Signal, computed, effect, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { AppLang, LANG_PATH, translations } from './translations';

const STORAGE_KEY = 'lang-preference';

/** `/es` and anything under `/es/` is Spanish; every other path is English. */
export function langFromUrl(url: string): AppLang {
  const path = url.split(/[?#]/)[0];
  return path === '/es' || path.startsWith('/es/') ? 'es' : 'en';
}

/**
 * The language is part of the URL (`/` vs `/es`), so both versions are
 * prerendered as real HTML. This service derives the current language from the
 * router; it never decides it on its own.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly lang = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => langFromUrl(e.urlAfterRedirects)),
    ),
    { initialValue: langFromUrl(this.router.url) },
  );

  readonly t = computed(() => translations[this.lang()]);

  /** Path of the home page in the current language, for in-page `[routerLink]`s. */
  readonly homePath = computed(() => this.pathFor(this.lang()));

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  /**
   * Picks the current language's entry from a per-feature dictionary, e.g.
   * `readonly text = inject(I18nService).localize(ABOUT_I18N)`.
   */
  localize<T>(dictionary: Record<AppLang, T>): Signal<T> {
    return computed(() => dictionary[this.lang()]);
  }

  /** URL of the current page in `lang` (the home page in that language). */
  pathFor(lang: AppLang): string {
    return LANG_PATH[lang];
  }

  /** Remembers an explicit choice so the first-visit redirect never overrides it. */
  rememberChoice(lang: AppLang): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Storage disabled (private mode, blocked cookies): the choice just isn't remembered.
    }
  }

  /**
   * Browser-only, first visit to `/`: a Spanish-speaking visitor with no saved
   * choice is sent to `/es`. Crawlers and the prerender never run this.
   */
  preferredRedirect(): AppLang | null {
    if (!this.isBrowser || this.lang() !== 'en') return null;
    let saved: string | null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
    if (saved) return null;
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : null;
  }
}
