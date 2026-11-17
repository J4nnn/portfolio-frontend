import { Component } from '@angular/core';
import { About } from '../about/about';
import { Contact } from '../contact/contact';
import { Experience } from '../experience/experience';
import { Hero } from '../hero/hero';
import { Projects } from '../projects/projects';
import { Skills } from '../skills/skills';

/** The single page: hero followed by every section, in SECTION_IDS order. */
@Component({
  selector: 'app-home',
  imports: [Hero, About, Experience, Skills, Projects, Contact],
  template: `
    <app-hero />
    <app-about />
    <app-experience />
    <app-skills />
    <app-projects />
    <app-contact />
  `,
})
export class Home {}
