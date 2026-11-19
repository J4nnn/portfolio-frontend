import { Component } from '@angular/core';
import { About } from '../about/about';
import { Contact } from '../contact/contact';
import { Experience } from '../experience/experience';
import { Hero } from '../hero/hero';
import { Projects } from '../projects/projects';
import { Skills } from '../skills/skills';
import { Reveal } from '../../shared/reveal/reveal';

/**
 * The single page: hero followed by every section, in SECTION_IDS order. Every
 * other section sits on a full-bleed band (`.band` in styles.scss), and every
 * section after the hero fades in as it scrolls into view (Reveal).
 */
@Component({
  selector: 'app-home',
  imports: [Hero, About, Experience, Skills, Projects, Contact, Reveal],
  template: `
    <app-hero />
    <app-about appReveal />
    <app-experience appReveal class="band" />
    <app-skills appReveal />
    <app-projects appReveal class="band" />
    <app-contact appReveal />
  `,
})
export class Home {}
