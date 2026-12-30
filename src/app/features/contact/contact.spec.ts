import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Clipboard } from '@angular/cdk/clipboard';
import { provideTaiga } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
import { provideAppIcons } from '../../core/icons';
import { Contact } from './contact';

@Component({ template: '' })
class Blank {}

describe('Contact', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'es', component: Blank },
        ]),
        provideTaiga(),
        provideAppIcons(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  async function render(url: string) {
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('shows the email and profiles in English, but not the location from the hero', async () => {
    const { el } = await render('/');
    expect(el.querySelector('#contact-title')?.textContent).toContain('Contact');
    const mailto = el.querySelector(`a[href="mailto:${SITE_CONFIG.email}"]`);
    expect(mailto?.textContent).toContain(SITE_CONFIG.email);
    expect(mailto?.getAttribute('aria-label')).toContain(SITE_CONFIG.email);
    expect(el.textContent).toContain('Copy email');
    expect(el.textContent).not.toContain('Bucaramanga');
    expect(el.querySelector('ul.links')?.getAttribute('aria-label')).toBe('Profiles');

    for (const url of [SITE_CONFIG.githubUrl, SITE_CONFIG.linkedinUrl]) {
      const link = el.querySelector(`a[href="${url}"]`);
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toContain('noopener');
      expect(link?.textContent).toContain('(opens in a new tab)');
    }

    const cvLink = el.querySelector<HTMLAnchorElement>('ul.links a[href="/cv-en.pdf"]');
    expect(cvLink?.hasAttribute('download')).toBe(true);
    expect(cvLink?.textContent).toContain('Download CV');
  });

  it('is translated on /es', async () => {
    const { el } = await render('/es');
    expect(el.querySelector('#contact-title')?.textContent).toContain('Contacto');
    expect(el.textContent).toContain('Copiar correo');
    expect(el.textContent).toContain('Escríbeme');
    expect(el.querySelector('ul.links')?.getAttribute('aria-label')).toBe('Perfiles');

    const cvLink = el.querySelector<HTMLAnchorElement>('ul.links a[href="/cv-es.pdf"]');
    expect(cvLink?.hasAttribute('download')).toBe(true);
    expect(cvLink?.textContent).toContain('Descargar CV');
  });

  it('copies the address, updates the button and resets after the timeout', async () => {
    const copy = vi.spyOn(TestBed.inject(Clipboard), 'copy').mockReturnValue(true);
    const { fixture, el } = await render('/es');
    vi.useFakeTimers();
    const button = el.querySelector<HTMLButtonElement>('button[type="button"]')!;

    button.click();
    fixture.detectChanges();

    expect(copy).toHaveBeenCalledWith(SITE_CONFIG.email);
    expect(button.textContent).toContain('¡Copiado!');
    expect(el.querySelector('[aria-live]')?.textContent).toContain('¡Copiado!');

    vi.advanceTimersByTime(2500);
    fixture.detectChanges();
    expect(button.textContent).toContain('Copiar correo');
  });

  it('shows visible and screen-reader feedback when copying fails', async () => {
    vi.spyOn(TestBed.inject(Clipboard), 'copy').mockReturnValue(false);
    const { fixture, el } = await render('/');
    const button = el.querySelector<HTMLButtonElement>('button[type="button"]')!;

    button.click();
    fixture.detectChanges();

    expect(button.textContent).toContain('Could not copy the address');
    expect(el.querySelector('[aria-live]')?.textContent).toContain('Could not copy the address');
  });

  it('never publishes a phone number', async () => {
    const { el } = await render('/');
    expect(el.querySelector('a[href^="tel:"]')).toBeNull();
  });
});
