import { Component, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { Navbar } from './shared/navbar/navbar';
import { Hero } from './features/hero/hero';
import { About } from './features/about/about';
import { Projects } from './features/projects/projects';
import { Contact } from './features/contact/contact';
import { SectionNav } from './shared/section-nav/section-nav';
import { Footer } from './shared/footer/footer';
import { SectionNavService } from './core/section-nav.service';

@Component({
  selector: 'app-root',
  imports: [Navbar, Hero, About, Projects, Contact, SectionNav, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements AfterViewInit, OnDestroy {
  private readonly sectionNav = inject(SectionNavService);

  ngAfterViewInit(): void {
    this.sectionNav.init();
  }

  ngOnDestroy(): void {
    this.sectionNav.destroy();
  }
}
