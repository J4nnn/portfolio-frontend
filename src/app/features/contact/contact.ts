import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { FadeIn } from '../../shared/fade-in.directive';

interface ContactLink {
  label: string;
  icon: string;
  href: string;
}

@Component({
  selector: 'app-contact',
  imports: [MatButtonModule, MatIconModule, FadeIn],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  readonly t = inject(I18nService).t;

  links: ContactLink[] = [
    { label: 'GitHub', icon: 'code', href: 'https://github.com/J4nnn' },
    { label: 'Email', icon: 'alternate_email', href: 'mailto:j4nn.dev@gmail.com' },
    { label: 'LinkedIn', icon: 'badge', href: 'https://www.linkedin.com/in/j4nn/' },
  ];
}
