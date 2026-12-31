import { isPlatformBrowser } from '@angular/common';
import {
  DOCUMENT,
  DestroyRef,
  Injector,
  PLATFORM_ID,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  TUI_DARK_MODE,
  TuiButton,
  TuiDataList,
  TuiDropdown,
  TuiDropdownDirective,
} from '@taiga-ui/core';
import { TuiFlagPipe } from '@taiga-ui/kit';
import { TuiAppBar } from '@taiga-ui/layout';
import { filter, map } from 'rxjs';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { AppLang, SECTION_IDS } from '../../core/translations';

type SectionId = (typeof SECTION_IDS)[number];

/** Flag shown for each language: the United States for English, Colombia for Spanish. */
const LANG_FLAG: Record<AppLang, 'US' | 'CO'> = { en: 'US', es: 'CO' };

/**
 * Sticky top bar: site mark (home link), section anchors (inline on wide screens, a
 * dropdown menu on narrow ones), language and theme switches.
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, TuiAppBar, TuiButton, TuiDataList, TuiDropdown, TuiFlagPipe],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly menuDropdown = viewChild(TuiDropdownDirective);
  protected readonly t = this.i18n.t;
  protected readonly darkMode = inject(TUI_DARK_MODE);

  protected readonly menuOpen = signal(false);
  protected readonly activeSection = signal<SectionId | null>(null);
  protected readonly menuLabel = computed(() =>
    this.menuOpen() ? this.t().header.closeMenu : this.t().header.openMenu,
  );
  protected readonly themeLabel = computed(() =>
    this.darkMode() ? this.t().header.toLight : this.t().header.toDark,
  );

  protected readonly brand = SITE_CONFIG.brand;
  protected readonly sections = SECTION_IDS;
  protected readonly home = this.i18n.homePath;
  protected readonly otherLang = computed<AppLang>(() => (this.i18n.lang() === 'en' ? 'es' : 'en'));
  protected readonly otherLangFlag = computed(() => LANG_FLAG[this.otherLang()]);
  protected readonly otherLangPath = computed(() => this.i18n.pathFor(this.otherLang()));

  private readonly navigationTick = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((_, index) => index + 1),
    ),
    { initialValue: 0 },
  );

  constructor() {
    // TuiDropdownA11y sets role="menu" on the portalled <tui-dropdown> element (and
    // TuiDataList clears its own role inside it), so name the dropdown host itself.
    effect(() => {
      const dropdown = this.menuDropdown()?.ref()?.location.nativeElement as
        HTMLElement | undefined;
      dropdown?.setAttribute('aria-label', this.t().header.nav);
    });

    // Track the visible home-page section for the nav indicator. Re-syncs after
    // navigations because Header stays mounted across route changes (e.g. / -> /404 -> /).
    if (isPlatformBrowser(this.platformId)) {
      effect((onCleanup) => {
        this.navigationTick();
        if (!this.i18n.isHomeRoute()) {
          this.activeSection.set(null);
          return;
        }

        let disconnect: (() => void) | null = null;
        const renderRef = afterNextRender(
          () => {
            disconnect = this.observeSections();
          },
          { injector: this.injector },
        );

        onCleanup(() => {
          renderRef.destroy();
          disconnect?.();
        });
      });
    }

    // Close the mobile menu if the viewport widens into the desktop nav layout.
    afterNextRender(() => {
      const media = this.document.defaultView?.matchMedia('(min-width: 48rem)');
      if (!media || typeof media.addEventListener !== 'function') return;
      const onChange = (event: MediaQueryListEvent): void => {
        if (event.matches) this.menuOpen.set(false);
      };
      media.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => media.removeEventListener('change', onChange));
    });
  }

  protected toggleTheme(): void {
    this.darkMode.set(!this.darkMode());
  }

  protected switchLang(): void {
    this.i18n.rememberChoice(this.otherLang());
  }

  private observeSections(): (() => void) | null {
    const view = this.document.defaultView;
    if (!view || typeof view.IntersectionObserver !== 'function') return null;

    const elements = SECTION_IDS.map((id) => ({
      id,
      element: this.document.getElementById(id),
    })).filter((entry): entry is { id: SectionId; element: HTMLElement } => entry.element !== null);

    if (elements.length === 0) return null;

    const idByElement = new Map<Element, SectionId>(
      elements.map(({ id, element }) => [element, id]),
    );
    const visible = new Set<SectionId>();

    const observer = new view.IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = idByElement.get(entry.target);
          if (!id) continue;
          if (entry.isIntersecting) {
            visible.add(id);
          } else {
            visible.delete(id);
          }
        }

        const firstVisible = SECTION_IDS.find((id) => visible.has(id));
        if (firstVisible) {
          this.activeSection.set(firstVisible);
        } else if (view.scrollY < 150) {
          this.activeSection.set(null);
        }
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );

    for (const { element } of elements) {
      observer.observe(element);
    }

    const onScroll = (): void => {
      if (visible.size === 0 && view.scrollY < 150) {
        this.activeSection.set(null);
      }
    };
    view.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      view.removeEventListener('scroll', onScroll);
    };
  }
}
