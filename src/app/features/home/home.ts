import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroComponent } from '../hero/hero';
import { SkillsComponent } from '../skills/skills';
import { AboutComponent } from '../about/about';
import { ProjectsComponent } from '../projects/projects';
import { ContactComponent } from '../contact/contact';

// Home stacks all sections in the order defined by the design guide:
// Hero → Core Stack (tech) → Research & Experience (about) → Projects (work) → Contact
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent,
    SkillsComponent,
    AboutComponent,
    ProjectsComponent,
    ContactComponent,
  ],
  template: `
    <app-hero />
    <app-skills />
    <app-about />
    <app-projects />
    <app-contact />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
