import { Component, inject } from '@angular/core';
import { TuiButton, TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { PROJECTS_I18N } from './projects.i18n';

@Component({
  selector: 'app-projects',
  imports: [TuiBadge, TuiButton, TuiCardLarge, TuiHeader, TuiTitle],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly text = this.i18n.localize(PROJECTS_I18N);
  protected readonly githubUrl = SITE_CONFIG.githubUrl;
}
