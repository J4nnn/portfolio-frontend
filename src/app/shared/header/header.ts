import {
  DOCUMENT,
  DestroyRef,
  Component,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  TUI_DARK_MODE,
  TuiButton,
  TuiDataList,
  TuiDropdown,
  TuiDropdownDirective,
} from '@taiga-ui/core';
import { TuiFlagPipe } from '@taiga-ui/kit';
import { TuiAppBar } from '@taiga-ui/layout';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { AppLang, SECTION_IDS } from '../../core/translations';

/** Flag shown for each language: the United States for English, Colombia for Spanish. */
const LANG_FLAG: Record<AppLang, 'US' | 'CO'> = { en: 'US', es: 'CO' };

/**
 * Sticky top bar: name (home link), section anchors (inline on wide screens, a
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
  private readonly i18n = inject(I18nService);
  private readonly menuDropdown = viewChild(TuiDropdownDirective);
  protected readonly t = this.i18n.t;
  protected readonly darkMode = inject(TUI_DARK_MODE);

  protected readonly menuOpen = signal(false);
  protected readonly menuLabel = computed(() =>
    this.menuOpen() ? this.t().header.closeMenu : this.t().header.openMenu,
  );
  protected readonly themeLabel = computed(() =>
    this.darkMode() ? this.t().header.toLight : this.t().header.toDark,
  );

  protected readonly name = SITE_CONFIG.authorName;
  protected readonly sections = SECTION_IDS;
  protected readonly home = this.i18n.homePath;
  protected readonly otherLang = computed<AppLang>(() => (this.i18n.lang() === 'en' ? 'es' : 'en'));
  protected readonly otherLangFlag = computed(() => LANG_FLAG[this.otherLang()]);
  protected readonly otherLangPath = computed(() => this.i18n.pathFor(this.otherLang()));

  constructor() {
    // TuiDropdownA11y sets role="menu" on the portalled <tui-dropdown> element (and
    // TuiDataList clears its own role inside it), so name the dropdown host itself.
    effect(() => {
      const dropdown = this.menuDropdown()?.ref()?.location.nativeElement as
        HTMLElement | undefined;
      dropdown?.setAttribute('aria-label', this.t().header.nav);
    });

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
}
