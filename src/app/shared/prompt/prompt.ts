import { Component, inject, input } from '@angular/core';
import { ClockService } from '../../core/clock.service';
import { SITE_CONFIG } from '../../core/config';

/**
 * The two-line zsh prompt from the reference: a powerline bar (user, cwd,
 * chevrons, clock) and a `❯ command` line. The bar is decoration and hidden
 * from assistive tech; the command is projected content, so the caller decides
 * its semantics (plain text, a heading, ...).
 */
@Component({
  selector: 'app-prompt',
  templateUrl: './prompt.html',
  styleUrl: './prompt.scss',
})
export class Prompt {
  readonly path = input('~/');
  readonly user = SITE_CONFIG.handle;
  readonly time = inject(ClockService).now;
}
