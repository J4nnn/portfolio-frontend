import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="not-found">
      <p class="code">404</p>
      <h1>{{ t().notFound.title }}</h1>
      <a mat-flat-button routerLink="/">
        <mat-icon iconPositionStart>home</mat-icon>
        {{ t().notFound.backHome }}
      </a>
    </div>
  `,
  styles: [
    `
      .not-found {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100dvh;
        gap: 1rem;
        text-align: center;
        padding: 2rem;
      }
      .code {
        font-family: 'JetBrains Mono', monospace;
        font-size: 5rem;
        font-weight: 400;
        margin: 0;
        opacity: 0.4;
        line-height: 1;
      }
      h1 {
        font-family: 'Crimson Pro', serif;
        font-size: 2rem;
        margin: 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  readonly t = inject(I18nService).t;
}
