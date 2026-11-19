import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Clipboard } from '@angular/cdk/clipboard';
import { provideTaiga } from '@taiga-ui/core';
import { SITE_CONFIG } from '../../core/config';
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
      ],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the email and profiles in English, but not the location from the hero', async () => {
    const el = await render('/');
    expect(el.querySelector('#contact-title')?.textContent).toContain('Contact');
    expect(el.querySelector(`a[href="mailto:${SITE_CONFIG.email}"]`)?.textContent).toContain(
      SITE_CONFIG.email,
    );
    expect(el.textContent).toContain('Copy email');
    expect(el.textContent).not.toContain('Bucaramanga');

    for (const url of [SITE_CONFIG.githubUrl, SITE_CONFIG.linkedinUrl]) {
      const link = el.querySelector(`a[href="${url}"]`);
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toContain('noopener');
    }
  });

  it('is translated on /es', async () => {
    const el = await render('/es');
    expect(el.querySelector('#contact-title')?.textContent).toContain('Contacto');
    expect(el.textContent).toContain('Copiar correo');
    expect(el.textContent).toContain('Escríbeme');
  });

  it('copies the address and confirms it in the current language', async () => {
    const copy = vi.spyOn(TestBed.inject(Clipboard), 'copy').mockReturnValue(true);
    await TestBed.inject(Router).navigateByUrl('/es');
    const fixture = TestBed.createComponent(Contact);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    el.querySelector<HTMLButtonElement>('button[type="button"]')?.click();
    await fixture.whenStable();

    expect(copy).toHaveBeenCalledWith(SITE_CONFIG.email);
    expect(el.querySelector('[aria-live]')?.textContent).toContain('¡Copiado!');
  });

  it('never publishes a phone number', async () => {
    const el = await render('/');
    expect(el.querySelector('a[href^="tel:"]')).toBeNull();
  });
});
