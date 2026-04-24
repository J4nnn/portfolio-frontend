import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, inject } from '@angular/core';
import { About } from '../about/about';
import { Contact } from '../contact/contact';
import { Hero } from '../hero/hero';
import { Projects } from '../projects/projects';
import { Skills } from '../skills/skills';
import { SectionNavService } from '../../core/section-nav.service';
import { SectionNav } from '../../shared/section-nav/section-nav';

@Component({
  selector: 'app-home',
  imports: [Hero, About, Skills, Projects, Contact, SectionNav],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements AfterViewInit, OnDestroy {
  private readonly sectionNav = inject(SectionNavService);

  ngAfterViewInit(): void {
    this.sectionNav.init();
  }

  ngOnDestroy(): void {
    this.sectionNav.destroy();
  }
}
