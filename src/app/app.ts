import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/navbar/navbar';
import { Footer } from './shared/footer/footer';
import { RouteTransition } from './shared/route-transition/route-transition';
import { CursorTrail } from './shared/cursor-trail/cursor-trail';

@Component({
  selector: 'app-root',
  imports: [Navbar, RouterOutlet, Footer, RouteTransition, CursorTrail],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
