import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { HERO_I18N } from './hero.i18n';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly text = inject(I18nService).localize(HERO_I18N);
}
