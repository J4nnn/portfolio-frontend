import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
import { Projects } from './projects';

describe('Projects', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [
        provideRouter([
          { path: '', component: Projects },
          { path: 'es', component: Projects },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  it('renders the CV projects and their dates, technologies and public profile link in English', async () => {
    const fixture = TestBed.createComponent(Projects);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#projects-title')?.textContent).toContain('Projects');
    expect(Array.from(el.querySelectorAll('h3'), (heading) => heading.textContent?.trim())).toEqual(
      ['COMA', 'SentIA', 'This portfolio'],
    );
    expect(el.textContent).toContain('modular monolith');
    expect(el.textContent).toContain('Backend developer');
    expect(el.textContent).toContain('FastAPI');
    expect(el.textContent).toContain('Firebase');
    expect(el.textContent).toContain('Present');
    expect(Array.from(el.querySelectorAll('time'), (time) => time.dateTime)).toEqual([
      '2025-09',
      '2024-10',
      '2024-11',
      '2026-11',
    ]);
    expect(
      Array.from(el.querySelectorAll('article'), (card) =>
        Array.from(card.children, (child) => child.localName),
      ),
    ).toEqual(Array(3).fill(['header', 'p', 'footer']));
    const links = el.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(el.querySelectorAll('article a')).toHaveLength(0);
    for (const link of links) {
      expect(link.href).toBe(SITE_CONFIG.githubUrl);
      expect(link.target).toBe('_blank');
      expect(link.rel).toContain('noopener');
    }
    expect(links[0].textContent).toContain('More on GitHub');
    expect(links[0].textContent).toContain('(opens in a new tab)');
  });

  it('updates the rendered content when the route changes to Spanish', async () => {
    const fixture = TestBed.createComponent(Projects);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    await router.navigateByUrl('/es');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#projects-title')?.textContent).toContain('Proyectos');
    expect(el.textContent).toContain('Este portafolio');
    expect(el.textContent).toContain('Desarrollador backend');
    expect(el.textContent).toContain('monolito modular');
    expect(el.textContent).toContain('Actualidad');
    expect(el.textContent).toContain('Nov 2026');
    expect(el.textContent).toContain('Más en GitHub');
    expect(el.querySelectorAll('article a')).toHaveLength(0);
    expect(el.querySelectorAll('a')).toHaveLength(1);
    expect(el.querySelector('a')?.href).toBe(SITE_CONFIG.githubUrl);
    expect(el.textContent).not.toContain('This portfolio');
    expect(el.querySelectorAll('article')).toHaveLength(3);
  });
});
