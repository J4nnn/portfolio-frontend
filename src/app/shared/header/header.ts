import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TUI_DARK_MODE, TuiButton, TuiDataList, TuiDropdown } from '@taiga-ui/core';
import { type TuiCountryIsoCode } from '@taiga-ui/i18n';
import { TuiFlagPipe } from '@taiga-ui/kit';
import { TuiAppBar } from '@taiga-ui/layout';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { AppLang, SECTION_IDS } from '../../core/translations';

/** Flag shown for each language: the United States for English, Colombia for Spanish. */
const LANG_FLAG: Record<AppLang, TuiCountryIsoCode> = { en: 'US', es: 'CO' };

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
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly darkMode = inject(TUI_DARK_MODE);

  protected readonly menuOpen = signal(false);
  protected readonly menuLabel = computed(() =>
    this.menuOpen() ? this.t().header.closeMenu : this.t().header.openMenu,
  );

  protected readonly name = SITE_CONFIG.authorName;
  protected readonly sections = SECTION_IDS;
  protected readonly home = computed(() => this.i18n.pathFor(this.i18n.lang()));
  protected readonly otherLang = computed<AppLang>(() => (this.i18n.lang() === 'en' ? 'es' : 'en'));
  protected readonly otherLangFlag = computed(() => LANG_FLAG[this.otherLang()]);
  protected readonly otherLangPath = computed(() => this.i18n.pathFor(this.otherLang()));

  protected toggleTheme(): void {
    this.darkMode.set(!this.darkMode());
  }

  protected switchLang(): void {
    this.i18n.rememberChoice(this.otherLang());
  }
}
