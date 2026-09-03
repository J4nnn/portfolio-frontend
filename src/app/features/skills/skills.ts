import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { animateOnScroll, prefersReducedMotion } from '../../core/animations';
import { BRAND_ICONS } from './icons';
import gsap from 'gsap';

type CategoryKey = 'languages' | 'frontend' | 'databases' | 'devops';

interface Skill {
  name: string;
  icon: string;
}

const CATEGORIES: ReadonlyArray<{ key: CategoryKey; skills: ReadonlyArray<Skill> }> = [
  {
    key: 'languages',
    skills: [
      { name: 'Python', icon: BRAND_ICONS['python'] },
      { name: 'TypeScript', icon: BRAND_ICONS['typescript'] },
      { name: 'C++', icon: BRAND_ICONS['cplusplus'] },
      { name: 'Node.js', icon: BRAND_ICONS['nodedotjs'] },
      { name: 'Django', icon: BRAND_ICONS['django'] },
      { name: 'Express', icon: BRAND_ICONS['express'] },
      { name: 'Spring Boot', icon: BRAND_ICONS['springboot'] },
    ],
  },
  {
    key: 'frontend',
    skills: [
      { name: 'Angular', icon: BRAND_ICONS['angular'] },
      { name: 'Angular Material', icon: BRAND_ICONS['materialdesign'] },
      { name: 'React', icon: BRAND_ICONS['react'] },
    ],
  },
  {
    key: 'databases',
    skills: [
      { name: 'PostgreSQL', icon: BRAND_ICONS['postgresql'] },
      { name: 'MongoDB', icon: BRAND_ICONS['mongodb'] },
    ],
  },
  {
    key: 'devops',
    skills: [
      { name: 'Docker', icon: BRAND_ICONS['docker'] },
      { name: 'Linux', icon: BRAND_ICONS['linux'] },
      { name: 'Bash', icon: BRAND_ICONS['gnubash'] },
      { name: 'Git', icon: BRAND_ICONS['git'] },
      { name: 'Podman', icon: BRAND_ICONS['podman'] },
    ],
  },
];

@Component({
  selector: 'app-skills',
  imports: [MatIconModule],
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Skills implements AfterViewInit, OnDestroy {
  readonly t = inject(I18nService).t;
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly categoryGroupsRef = viewChildren<ElementRef<HTMLElement>>('categoryGroup');
  private ctx: gsap.Context | null = null;

  protected readonly categories = computed(() => {
    const labels = this.t().skills.categories;
    return CATEGORIES.map((c) => ({ key: c.key, title: labels[c.key], skills: c.skills }));
  });

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = this.h2Ref()?.nativeElement;
    const groups = this.categoryGroupsRef().map((g) => g.nativeElement);

    if (prefersReducedMotion() || !h2 || groups.length === 0) return;

    gsap.set(h2, { opacity: 0, x: -44 });
    gsap.set(groups, { opacity: 0, y: 28 });

    this.ctx = animateOnScroll(root, () => {
      gsap
        .timeline()
        .to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' })
        .to(
          groups,
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', stagger: 0.15 },
          '-=0.45',
        );
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
