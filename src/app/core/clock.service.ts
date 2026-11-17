import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const PLACEHOLDER = '--:--';

function format(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Visitor's local time (HH:MM) for the prompt segments. The prerendered HTML
 * shows `--:--` — a build-time clock would be wrong for everyone — and the
 * browser fills it in after hydration.
 */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly time = signal(PLACEHOLDER);
  readonly now = this.time.asReadonly();
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private started = false;

  /** Starts ticking (browser only; a no-op during prerendering). */
  start(): void {
    if (this.started || !this.isBrowser) return;
    this.started = true;
    const tick = () => this.time.set(format(new Date()));
    tick();
    const msToNextMinute = 60_000 - (Date.now() % 60_000);
    setTimeout(() => {
      tick();
      setInterval(tick, 60_000);
    }, msToNextMinute);
  }
}
