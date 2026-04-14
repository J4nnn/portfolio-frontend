import { Component } from '@angular/core';
import { Navbar } from './shared/navbar/navbar';
import { Hero } from './features/hero/hero';
import { About } from './features/about/about';
import { Projects } from './features/projects/projects';
import { Contact } from './features/contact/contact';

@Component({
  selector: 'app-root',
  imports: [Navbar, Hero, About, Projects, Contact],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
