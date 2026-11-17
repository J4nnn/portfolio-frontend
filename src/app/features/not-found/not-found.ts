import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n.service';
import { Prompt } from '../../shared/prompt/prompt';

@Component({
  selector: 'app-not-found',
  imports: [Prompt, RouterLink],
  template: `
    <app-prompt>cd {{ path }}</app-prompt>
    <h1 class="error">zsh: {{ t().notFound.title }}: {{ path }}</h1>
    <p class="hint">{{ t().notFound.message }}</p>
    <app-prompt class="next"
      ><a [routerLink]="home()">{{ t().notFound.back }}</a></app-prompt
    >
  `,
  styles: `
    .error {
      margin-top: 0.75rem;
      color: var(--red);
    }
    .hint {
      color: var(--fg-muted);
    }
    .next {
      margin-top: 2rem;
    }
  `,
})
export class NotFound {
  private readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;
  readonly path = inject(Router).url;
  readonly home = computed(() => this.i18n.pathFor(this.i18n.lang()));
}
