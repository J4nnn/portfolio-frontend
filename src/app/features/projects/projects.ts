import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PROJECTS } from './projects.data';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-projects',
  imports: [
    MatButtonModule,  // mat-icon-button for GitHub / live-link buttons
    MatIconModule,    // <mat-icon>
    RevealDirective,
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  // Exposed as a plain readonly array — this data never changes at runtime
  // so a signal isn't necessary. The template iterates it with @for.
  protected readonly projects = PROJECTS;
}
