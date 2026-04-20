import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouteTransitionService } from '../../core/route-transition.service';

@Component({
  selector: 'app-route-transition',
  imports: [],
  templateUrl: './route-transition.html',
  styleUrl: './route-transition.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RouteTransition {
  protected readonly transition = inject(RouteTransitionService);
}
