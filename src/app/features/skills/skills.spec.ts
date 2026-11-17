import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { Skills } from './skills';
import { SKILL_CATEGORIES } from './skills.i18n';

describe('Skills', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Skills],
      providers: [
        provideRouter([
          { path: '', component: Skills },
          { path: 'es', component: Skills },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(Skills);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders categories and skill items in English by default', async () => {
    const el = await render('/');

    expect(el.querySelector('section#skills')).not.toBeNull();
    expect(el.querySelector('#skills-title')?.textContent?.trim()).toBe('Skills');

    const headings = Array.from(el.querySelectorAll('h3')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Languages', 'Databases', 'Frameworks', 'Tools']);

    const chips = Array.from(el.querySelectorAll('ul li [tuiChip]')).map((c) =>
      c.textContent?.trim(),
    );
    const expectedItems = SKILL_CATEGORIES.flatMap((c) => c.items);
    expect(chips).toEqual(expectedItems);
    expect(el.querySelectorAll('tui-icon').length).toBe(SKILL_CATEGORIES.length);
  });

  it('renders category labels in Spanish when navigating to /es', async () => {
    const el = await render('/es');

    expect(el.querySelector('#skills-title')?.textContent?.trim()).toBe('Habilidades');

    const headings = Array.from(el.querySelectorAll('h3')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Lenguajes', 'Bases de datos', 'Frameworks', 'Herramientas']);

    const chips = Array.from(el.querySelectorAll('ul li [tuiChip]')).map((c) =>
      c.textContent?.trim(),
    );
    expect(chips).toContain('Python');
    expect(chips).toContain('PostgreSQL');
    expect(chips).toContain('Angular');
    expect(chips).toContain('Git / GitHub');
  });
});
