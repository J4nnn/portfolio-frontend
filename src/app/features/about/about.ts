import { Component, inject } from '@angular/core';
import { TuiCell, TuiTitle } from '@taiga-ui/core';
import { TuiAvatar } from '@taiga-ui/kit';
import { TuiCardLarge } from '@taiga-ui/layout';
import { I18nService } from '../../core/i18n.service';
import { ABOUT_I18N } from './about.i18n';

@Component({
  selector: 'app-about',
  imports: [TuiAvatar, TuiCardLarge, TuiCell, TuiTitle],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly text = inject(I18nService).localize(ABOUT_I18N);
}
