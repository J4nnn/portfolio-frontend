import { Injectable, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RouteTransitionService implements OnDestroy {
  private readonly router = inject(Router);
  private readonly subscription: Subscription | null = null;
  private readonly minimumVisibleMs = 320;

  private activeNavId: number | null = null;
  private startedAt = 0;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly _active = signal(false);
  readonly active = this._active.asReadonly();

  constructor() {
    // Skip on the server: the overlay's hide timer would otherwise leave
    // `active` baked as true in prerendered HTML.
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.handleNavigationStart(event);
        return;
      }

      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.handleNavigationFinish(event.id);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.clearHideTimer();
  }

  private handleNavigationStart(event: NavigationStart): void {
    const currentPath = this.toPath(this.router.url);
    const nextPath = this.toPath(event.url);

    // Ignore fragment-only navigations so section jumps keep feeling instant.
    if (currentPath === nextPath) return;

    this.activeNavId = event.id;
    this.startedAt = Date.now();
    this.clearHideTimer();
    this._active.set(true);
  }

  private handleNavigationFinish(navId: number): void {
    if (this.activeNavId !== navId) return;

    const elapsed = Date.now() - this.startedAt;
    const remaining = Math.max(0, this.minimumVisibleMs - elapsed);

    this.clearHideTimer();
    this.hideTimer = setTimeout(() => {
      this._active.set(false);
      this.activeNavId = null;
      this.hideTimer = null;
    }, remaining);
  }

  private toPath(url: string): string {
    return url.split('#')[0].split('?')[0] || '/';
  }

  private clearHideTimer(): void {
    if (!this.hideTimer) return;
    clearTimeout(this.hideTimer);
    this.hideTimer = null;
  }
}
