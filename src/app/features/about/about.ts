import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { ABOUT_I18N } from './about.i18n';

@Component({
  selector: 'app-about',
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly text = inject(I18nService).localize(ABOUT_I18N);
}
