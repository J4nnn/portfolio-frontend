import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { CONTACT_I18N } from './contact.i18n';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly text = inject(I18nService).localize(CONTACT_I18N);
}
