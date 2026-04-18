import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { FadeIn } from '../../shared/fade-in.directive';

@Component({
  selector: 'app-about',
  imports: [MatIconModule, FadeIn],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  readonly t = inject(I18nService).t;
}
