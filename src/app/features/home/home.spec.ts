import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { provideAppIcons } from '../../core/icons';
import { SECTION_IDS } from '../../core/translations';
import { Home } from './home';

describe('Home', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideTaiga(), provideAppIcons()],
    }).compileComponents();
  });

  it('composes the hero and all sections in SECTION_IDS order with bands and reveal', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('h1')).toHaveLength(1);
    const sectionIds = Array.from(el.querySelectorAll('section[id]'), (s) => s.id);
    expect(sectionIds).toEqual([...SECTION_IDS]);

    expect(el.querySelector('app-experience')?.classList).toContain('band');
    expect(el.querySelector('app-projects')?.classList).toContain('band');
    expect(el.querySelectorAll('[appReveal]')).toHaveLength(SECTION_IDS.length);
  });
});
