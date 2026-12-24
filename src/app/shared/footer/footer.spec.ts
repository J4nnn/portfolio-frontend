import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { Footer } from './footer';

describe('Footer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([{ path: 'es', children: [] }]), provideTaiga()],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(Footer);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('links every section, back to the top and keeps the copyright in English', async () => {
    const el = await render('/');
    const nav = el.querySelector('footer nav');
    expect(nav?.getAttribute('aria-label')).toBe('Footer');
    expect(
      Array.from(nav?.querySelectorAll('a') ?? [], (a) => [
        a.textContent?.trim(),
        a.getAttribute('href'),
      ]),
    ).toEqual([
      ['About', '/#about'],
      ['Experience', '/#experience'],
      ['Skills', '/#skills'],
      ['Projects', '/#projects'],
      ['Contact', '/#contact'],
    ]);
    const top = el.querySelector('.footer__meta a');
    expect(top?.textContent?.trim()).toBe('Back to top');
    expect(top?.getAttribute('href')).toBe('/#top');
    expect(el.textContent).toContain(`© ${new Date().getFullYear()} Janer Vega`);
  });

  it('stays on the Spanish page from /es', async () => {
    const el = await render('/es');
    expect(el.querySelector('footer nav')?.getAttribute('aria-label')).toBe('Pie de página');
    expect(el.querySelector('footer nav a')?.getAttribute('href')).toBe('/es#about');
    const top = el.querySelector('.footer__meta a');
    expect(top?.textContent?.trim()).toBe('Volver arriba');
    expect(top?.getAttribute('href')).toBe('/es#top');
  });

  it('scrolls to the top when clicking Back to top', async () => {
    const scroll = vi.spyOn(TestBed.inject(ViewportScroller), 'scrollToPosition');
    const el = await render('/');
    el.querySelector<HTMLAnchorElement>('.footer__meta a')?.click();
    expect(scroll).toHaveBeenCalledWith([0, 0]);
  });
});
