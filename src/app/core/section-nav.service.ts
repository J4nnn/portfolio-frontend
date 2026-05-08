import { Injectable, signal } from '@angular/core';

export const SECTION_IDS = ['hero', 'about', 'skills', 'projects', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

@Injectable({ providedIn: 'root' })
export class SectionNavService {
  readonly activeIndex = signal(0);
  private observer: IntersectionObserver | null = null;

  init(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const i = SECTION_IDS.indexOf(entry.target.id as SectionId);
            if (i !== -1) this.activeIndex.set(i);
          }
        }
      },
      { threshold: 0.4 },
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) this.observer.observe(el);
    }
  }

  destroy(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  scrollTo(index: number): void {
    this.scrollToId(SECTION_IDS[index]);
  }

  scrollToId(id: SectionId): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
