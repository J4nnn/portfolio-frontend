import { ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiButton, tuiButtonOptionsProvider } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { SECTION_IDS } from '../../core/translations';

/**
 * Page footer: the section links again (same anchors and labels as the header),
 * a "back to top" link and the copyright line. It sits on a full-bleed band, so
 * it reads as the last stripe of the page's alternating rhythm.
 */
@Component({
  selector: 'app-footer',
  imports: [RouterLink, TuiButton],
  providers: [tuiButtonOptionsProvider({ appearance: 'flat', size: 's' })],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private readonly i18n = inject(I18nService);
  private readonly scroller = inject(ViewportScroller);
  protected readonly t = this.i18n.t;
  protected readonly name = SITE_CONFIG.authorName;
  protected readonly year = new Date().getFullYear();
  protected readonly sections = SECTION_IDS;
  protected readonly home = this.i18n.homePath;

  /**
   * The link's href (`#top`, the <tui-root> element) works without JS; this also
   * scrolls when the URL already ends in #top, where the router does nothing.
   */
  protected toTop(): void {
    this.scroller.scrollToPosition([0, 0]);
  }
}
