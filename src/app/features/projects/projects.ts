import { Component, DestroyRef, inject, TemplateRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiButton, TuiDialogContext, TuiDialogService, TuiTitle } from '@taiga-ui/core';
import { TuiBadge } from '@taiga-ui/kit';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { PROJECTS_I18N, ProjectText } from './projects.i18n';

@Component({
  selector: 'app-projects',
  imports: [TuiBadge, TuiButton, TuiCardLarge, TuiHeader, TuiTitle],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  private readonly i18n = inject(I18nService);
  private readonly dialogs = inject(TuiDialogService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly t = this.i18n.t;
  protected readonly text = this.i18n.localize(PROJECTS_I18N);
  protected readonly githubUrl = SITE_CONFIG.githubUrl;

  protected openDetails(
    project: ProjectText,
    content: TemplateRef<TuiDialogContext<void, ProjectText>>,
  ): void {
    this.dialogs
      .open(content, {
        label: project.title,
        data: project,
        size: 'm',
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
