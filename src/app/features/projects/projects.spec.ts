import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga, TuiRoot } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
import { Projects } from './projects';

// Taiga dialogs render in <tui-root>'s portal layer.
@Component({
  imports: [Projects, TuiRoot],
  template: '<tui-root><app-projects /></tui-root>',
})
class Host {}

describe('Projects', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideRouter([
          { path: '', component: Host },
          { path: 'es', component: Host },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  async function render(url: string) {
    const fixture = TestBed.createComponent(Host);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders all 5 projects, dates, technologies, live links and GitHub link in English', async () => {
    const { el } = await render('/');

    expect(el.querySelector('#projects-title')?.textContent).toContain('Projects');
    expect(Array.from(el.querySelectorAll('h3'), (heading) => heading.textContent?.trim())).toEqual(
      ['COMA', 'Datos a la U', 'SentIA', 'Sudoku', 'This portfolio'],
    );
    expect(el.textContent).toContain('modular monolith');
    expect(el.textContent).toContain('3rd place nationwide');
    expect(el.textContent).toContain('Backend developer');
    expect(el.textContent).toContain('FastAPI');
    expect(el.textContent).toContain('Firebase');
    expect(el.textContent).toContain('Present');
    expect(Array.from(el.querySelectorAll('time'), (time) => time.dateTime)).toEqual([
      '2025-09',
      '2024',
      '2024-10',
      '2024-11',
      '2026-12',
      '2026-11',
    ]);

    // Single-year date for Datos a la U renders without a trailing dash.
    const datosCard = el.querySelectorAll('article')[1];
    const datosDateLine = datosCard.querySelectorAll('p[tuiSubtitle]')[1]?.textContent?.trim();
    expect(datosDateLine).toBe('2024');

    expect(
      Array.from(el.querySelectorAll('article'), (card) =>
        Array.from(card.children, (child) => child.localName),
      ),
    ).toEqual(Array(5).fill(['header', 'p', 'footer']));

    // Only the public projects have links.
    const cardLinks = el.querySelectorAll<HTMLAnchorElement>('article a');
    expect(Array.from(cardLinks, (link) => link.href)).toEqual([
      `${SITE_CONFIG.sudokuUrl}/`,
      SITE_CONFIG.sudokuRepoUrl,
      `${SITE_CONFIG.siteUrl}/`,
      SITE_CONFIG.portfolioRepoUrl,
    ]);
    expect(cardLinks[0].textContent).toContain('Play');
    expect(cardLinks[1].textContent).toContain('Code');
    expect(cardLinks[2].textContent).toContain('Live site');
    for (const link of cardLinks) {
      expect(link.target).toBe('_blank');
      expect(link.rel).toContain('noopener');
      expect(link.textContent).toContain('(opens in a new tab)');
    }

    const sectionLinks = el.querySelectorAll<HTMLAnchorElement>('section > a');
    expect(sectionLinks).toHaveLength(1);
    expect(sectionLinks[0].href).toBe(SITE_CONFIG.githubUrl);
    expect(sectionLinks[0].target).toBe('_blank');
    expect(sectionLinks[0].rel).toContain('noopener');
    expect(sectionLinks[0].textContent).toContain('More on GitHub');
    expect(sectionLinks[0].textContent).toContain('(opens in a new tab)');
  });

  it('updates the rendered content when the route changes to Spanish', async () => {
    const { fixture, el } = await render('/');
    await TestBed.inject(Router).navigateByUrl('/es');
    await fixture.whenStable();

    expect(el.querySelector('#projects-title')?.textContent).toContain('Proyectos');
    expect(Array.from(el.querySelectorAll('h3'), (heading) => heading.textContent?.trim())).toEqual(
      ['COMA', 'Datos a la U', 'SentIA', 'Sudoku', 'Este portafolio'],
    );
    expect(el.textContent).toContain('3.er lugar nacional');
    expect(el.textContent).toContain('Desarrollador backend');
    expect(el.textContent).toContain('monolito modular');
    expect(el.textContent).toContain('Actualidad');
    expect(el.textContent).toContain('Nov 2026');
    expect(el.textContent).toContain('Más en GitHub');
    expect(el.textContent).toContain('Detalles');
    expect(el.textContent).not.toContain('This portfolio');

    const cardLinks = el.querySelectorAll<HTMLAnchorElement>('article a');
    expect(Array.from(cardLinks, (link) => link.href)).toEqual([
      `${SITE_CONFIG.sudokuUrl}/es`,
      SITE_CONFIG.sudokuRepoUrl,
      `${SITE_CONFIG.siteUrl}/`,
      SITE_CONFIG.portfolioRepoUrl,
    ]);
    expect(cardLinks[0].textContent).toContain('Jugar');
    expect(cardLinks[1].textContent).toContain('Código');
    expect(cardLinks[2].textContent).toContain('Sitio en vivo');
    expect(cardLinks[0].textContent).toContain('(se abre en una pestaña nueva)');
    expect(el.querySelectorAll('article')).toHaveLength(5);
  });

  it('opens and closes the Taiga details dialog with highlights, tags and links', async () => {
    const { fixture, el } = await render('/');

    expect(el.querySelector('tui-dialog')).toBeNull();

    const detailsButtons = el.querySelectorAll<HTMLButtonElement>('article button[tuiButton]');
    expect(detailsButtons).toHaveLength(5);

    // Open details for "This portfolio" (includes a live link).
    detailsButtons[4].click();
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = el.querySelector<HTMLElement>('tui-dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('This portfolio');
    expect(dialog?.textContent).toContain('Highlights');
    expect(dialog?.textContent).toContain('Technologies');
    expect(dialog?.textContent).toContain('Prerendered bilingual routes');
    expect(dialog?.textContent).toContain('Angular 22');

    const dialogLink = dialog?.querySelector<HTMLAnchorElement>('footer a');
    expect(dialogLink?.href).toBe(`${SITE_CONFIG.siteUrl}/`);
    expect(dialogLink?.textContent).toContain('Live site');
    expect(dialogLink?.textContent).toContain('(opens in a new tab)');

    const closeButton = dialog?.querySelector<HTMLButtonElement>('footer button[tuiButton]');
    expect(closeButton?.textContent).toContain('Close');
    closeButton?.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.querySelector('tui-dialog')).toBeNull();
  });
});
