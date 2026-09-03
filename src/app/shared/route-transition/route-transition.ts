import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouteTransitionService } from '../../core/route-transition.service';
import { I18nService } from '../../core/i18n.service';

@Component({
  selector: 'app-route-transition',
  imports: [],
  templateUrl: './route-transition.html',
  styleUrl: './route-transition.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteTransition {
  protected readonly transition = inject(RouteTransitionService);
  readonly t = inject(I18nService).t;
}
