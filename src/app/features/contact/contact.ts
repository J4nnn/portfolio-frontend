import { Clipboard } from '@angular/cdk/clipboard';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { TuiCard } from '@taiga-ui/layout';
import { SITE_CONFIG } from '../../core/config';
import { I18nService } from '../../core/i18n.service';
import { CONTACT_I18N } from './contact.i18n';

type CopyState = 'idle' | 'copied' | 'failed';

/** How long the "Copied" confirmation stays on the button. */
const COPY_FEEDBACK_MS = 2500;

@Component({
  selector: 'app-contact',
  imports: [TuiButton, TuiCard],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  private readonly clipboard = inject(Clipboard);
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly text = this.i18n.localize(CONTACT_I18N);

  protected readonly email = SITE_CONFIG.email;
  protected readonly mailto = `mailto:${SITE_CONFIG.email}`;
  protected readonly githubUrl = SITE_CONFIG.githubUrl;
  protected readonly linkedinUrl = SITE_CONFIG.linkedinUrl;

  protected readonly copyState = signal<CopyState>('idle');
  private resetTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  /** Runs only on a click, so it never touches the clipboard during prerendering. */
  protected copyEmail(): void {
    this.copyState.set(this.clipboard.copy(this.email) ? 'copied' : 'failed');
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.copyState.set('idle'), COPY_FEEDBACK_MS);
  }
}
