import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

// @Injectable({ providedIn: 'root' }) means Angular creates one single instance
// of this service and shares it across the whole app (a "singleton").
@Injectable({ providedIn: 'root' })
export class ThemeService {
  // Inject the DOCUMENT token instead of using `document` directly.
  // This is important for SSR (Server-Side Rendering): on the server there is
  // no real browser document, so Angular provides a safe substitute.
  private readonly doc = inject(DOCUMENT);

  // signal() is Angular's reactive primitive. When isDark changes, any template
  // or computed() that reads it will automatically update — no manual change
  // detection needed.
  readonly isDark = signal(false);

  // Called when the user clicks the dark-mode toggle button in the toolbar.
  toggle(): void {
    // update() receives the current value and returns the new one
    this.isDark.update(current => !current);

    // Set a data attribute on <html> so our CSS can react to it:
    //   html[data-theme="dark"] { ... }  ← defined in styles.scss
    this.doc.documentElement.setAttribute(
      'data-theme',
      this.isDark() ? 'dark' : 'light',
    );
  }
}
