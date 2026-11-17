import { Component, inject } from '@angular/core';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'app-footer',
  template: ` <p>© {{ year }} {{ name }} · {{ t().footer.builtWith }}</p> `,
  styles: `
    :host {
      display: block;
      padding: 2rem var(--page-gutter);
      text-align: center;
      font: var(--tui-typography-body-s);
      color: var(--tui-text-secondary);
    }

    p {
      margin: 0;
    }
  `,
})
export class Footer {
  protected readonly t = inject(I18nService).t;
  protected readonly name = SITE_CONFIG.authorName;
  protected readonly year = new Date().getFullYear();
}
