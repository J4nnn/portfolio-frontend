import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { PROJECTS_I18N } from './projects.i18n';

@Component({
  selector: 'app-projects',
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  protected readonly text = inject(I18nService).localize(PROJECTS_I18N);
}
