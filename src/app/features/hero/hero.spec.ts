import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
import { provideAppIcons } from '../../core/icons';
import { Hero } from './hero';

@Component({ template: '' })
class Empty {}

describe('Hero', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero],
      providers: [
        provideRouter([
          { path: '', component: Empty },
          { path: 'es', component: Empty },
        ]),
        provideTaiga(),
        provideAppIcons(),
      ],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(Hero);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the name as the only h1 with the English copy', async () => {
    const el = await render('/');
    const h1s = el.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent).toContain(SITE_CONFIG.authorName);
    expect(el.textContent).toContain('Systems Engineering student · Software developer');
    expect(el.textContent).toContain('Bucaramanga, Colombia');
    expect(el.querySelector('img')?.getAttribute('alt')).toContain('Janer Vega');

    const contact = el.querySelector<HTMLAnchorElement>('a[href="/#contact"]');
    expect(contact?.textContent).toContain('Get in touch');
    expect(el.querySelector('a[href="/#projects"]')?.textContent).toContain('View projects');
  });

  it('links to GitHub and LinkedIn as labelled icon buttons in a new tab', async () => {
    const el = await render('/');
    const profiles: [string, string][] = [
      [SITE_CONFIG.githubUrl, 'GitHub'],
      [SITE_CONFIG.linkedinUrl, 'LinkedIn'],
    ];
    for (const [url, label] of profiles) {
      const link = el.querySelector(`a[href="${url}"]`);
      expect(link?.hasAttribute('tuiIconButton')).toBe(true);
      expect(link?.textContent).toContain(label);
      expect(link?.textContent).toContain('(opens in a new tab)');
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toContain('noopener');
    }
  });

  it('switches to Spanish under /es and keeps in-page links on /es', async () => {
    const el = await render('/es');
    expect(el.textContent).toContain('Estudiante de Ingeniería de Sistemas');
    expect(el.textContent).toContain('Contáctame');
    expect(el.querySelector('img')?.getAttribute('alt')).toContain('Retrato');
    expect(el.querySelector('a[href="/es#contact"]')).not.toBeNull();
    expect(el.querySelector('a[href="/es#projects"]')).not.toBeNull();
  });
});
