import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { EXPERIENCE_I18N } from './experience.i18n';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class Experience {
  protected readonly text = inject(I18nService).localize(EXPERIENCE_I18N);
}
