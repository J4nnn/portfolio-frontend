import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { FadeIn } from '../../shared/fade-in.directive';

@Component({
  selector: 'app-about',
  imports: [FadeIn],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  readonly t = inject(I18nService).t;
}
