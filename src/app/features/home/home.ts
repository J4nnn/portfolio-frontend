import { Component } from '@angular/core';
import { About } from '../about/about';
import { Contact } from '../contact/contact';
import { Experience } from '../experience/experience';
import { Hero } from '../hero/hero';
import { Projects } from '../projects/projects';
import { Skills } from '../skills/skills';

/**
 * The single page: hero followed by every section, in SECTION_IDS order. Every
 * other section sits on a full-bleed band (`.band` in styles.scss).
 */
@Component({
  selector: 'app-home',
  imports: [Hero, About, Experience, Skills, Projects, Contact],
  template: `
    <app-hero />
    <app-about />
    <app-experience class="band" />
    <app-skills />
    <app-projects class="band" />
    <app-contact />
  `,
})
export class Home {}
