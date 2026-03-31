import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ThemeService } from './core/theme.service';

@Component({
  selector: 'app-root',
  // List every Angular Material module the template uses.
  // In Angular 21 standalone components, you import directly — no NgModule needed.
  imports: [
    RouterOutlet,
    MatToolbarModule,  // <mat-toolbar>
    MatSidenavModule,  // <mat-sidenav-container>, <mat-sidenav>, <mat-sidenav-content>
    MatButtonModule,   // mat-button, mat-icon-button directives
    MatIconModule,     // <mat-icon>
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  // OnPush means Angular only checks this component for changes when:
  // - an @Input changes
  // - an event fires from inside this component
  // - a signal it reads changes
  // This is more efficient than the default "check everything" strategy.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  // inject() is the modern alternative to constructor injection.
  // protected means the template can access it, but external code can't.
  protected readonly theme = inject(ThemeService);
}
