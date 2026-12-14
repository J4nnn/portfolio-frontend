import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { provideAppIcons } from '../../core/icons';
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
        provideAppIcons(),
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
    const expectedItems = SKILL_CATEGORIES.flatMap((c) => c.items.map((i) => i.name));
    expect(chips).toEqual(expectedItems);
    expect(el.querySelectorAll('tui-icon').length).toBe(SKILL_CATEGORIES.length);
  });

  it('shows a decorative logo at the start of every skill chip', async () => {
    const el = await render('/');
    const items = SKILL_CATEGORIES.flatMap((c) => c.items);
    const chips = Array.from(el.querySelectorAll<HTMLElement>('ul li [tuiChip]'));

    expect(chips.length).toBe(items.length);
    chips.forEach((chip, index) => {
      const icon = chip.style.getPropertyValue('--t-icon-start');
      // The icon is the chip's ::before mask: no element, so nothing for assistive tech to read.
      expect(chip.children.length).toBe(0);
      expect(icon).not.toBe('');
      if (items[index].icon.startsWith('@tui.si-')) {
        // Simple Icons logos come from the bundled registry, not from the asset folder.
        expect(icon).toContain('data:image/svg+xml');
      }
    });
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
    expect(chips).toContain('Odoo');
    expect(chips).toContain('Git / GitHub');
  });
});
