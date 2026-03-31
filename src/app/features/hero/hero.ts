import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-hero',
  imports: [
    MatButtonModule,  // mat-flat-button, mat-stroked-button
    MatIconModule,    // <mat-icon> for the arrow icon in the CTA
    RevealDirective,  // scroll-triggered entrance animation
  ],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {}
