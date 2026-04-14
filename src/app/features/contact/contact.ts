import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface ContactLink {
  label: string;
  icon: string;
  href: string;
}

@Component({
  selector: 'app-contact',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  links: ContactLink[] = [
    { label: 'GitHub', icon: 'code', href: 'https://github.com/J4nnn' },
    { label: 'Email', icon: 'mail', href: 'mailto:hello@example.com' },
    { label: 'LinkedIn', icon: 'work', href: 'https://linkedin.com' },
  ];
}
