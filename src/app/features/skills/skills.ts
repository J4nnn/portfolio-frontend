import { Component, inject } from '@angular/core';
import { TuiIcon, TuiTitle } from '@taiga-ui/core';
import { TuiChip, tuiChipOptionsProvider } from '@taiga-ui/kit';
import {
  TuiCardLarge,
  tuiCardOptionsProvider,
  TuiHeader,
  tuiHeaderOptionsProvider,
} from '@taiga-ui/layout';
import { I18nService } from '../../core/i18n.service';
import { SKILL_CATEGORIES, SKILLS_I18N } from './skills.i18n';

@Component({
  selector: 'app-skills',
  imports: [TuiCardLarge, TuiChip, TuiHeader, TuiIcon, TuiTitle],
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
  providers: [
    tuiCardOptionsProvider({ appearance: 'neutral', space: 'compact' }),
    tuiHeaderOptionsProvider({ size: 'h6' }),
    tuiChipOptionsProvider({ appearance: 'secondary', size: 's' }),
  ],
})
export class Skills {
  protected readonly text = inject(I18nService).localize(SKILLS_I18N);
  protected readonly categories = SKILL_CATEGORIES;
}
