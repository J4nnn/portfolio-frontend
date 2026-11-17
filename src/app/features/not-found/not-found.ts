import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TuiButton } from '@taiga-ui/core';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TuiButton],
  template: `
    <section class="section">
      <h1 class="section__title">{{ t().notFound.title }}</h1>
      <p>{{ t().notFound.message }}</p>
      <a appearance="primary" tuiButton [routerLink]="home()">{{ t().notFound.back }}</a>
    </section>
  `,
  styles: `
    p {
      margin: 0 0 1.5rem;
      color: var(--tui-text-secondary);
    }
  `,
})
export class NotFound {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly home = computed(() => this.i18n.pathFor(this.i18n.lang()));
}
