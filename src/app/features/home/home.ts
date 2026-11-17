import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { Prompt } from '../../shared/prompt/prompt';

@Component({
  selector: 'app-home',
  imports: [Prompt],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly t = inject(I18nService).t;
}
