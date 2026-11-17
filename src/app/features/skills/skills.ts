import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { SKILLS_I18N } from './skills.i18n';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  protected readonly text = inject(I18nService).localize(SKILLS_I18N);
}
