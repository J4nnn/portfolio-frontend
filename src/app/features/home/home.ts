import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroComponent } from '../hero/hero';
import { AboutComponent } from '../about/about';
import { ProjectsComponent } from '../projects/projects';
import { SkillsComponent } from '../skills/skills';
import { ContactComponent } from '../contact/contact';

// Home is the single routed page of the portfolio.
// It acts as a container that stacks all the sections in order.
// Each section is its own standalone component.
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    AboutComponent,
    ProjectsComponent,
    SkillsComponent,
    ContactComponent,
  ],
  template: `
    <app-hero />
    <app-about />
    <app-projects />
    <app-skills />
    <app-contact />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
