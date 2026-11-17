import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { App } from './app';
import { routes } from './app.routes';

// These specs render the whole routed page (every section, lazily loaded). The first
// render compiles all of it, which can exceed Vitest's 5s default on a busy machine.
const PAGE_RENDER_TIMEOUT_MS = 20_000;

describe('App', { timeout: PAGE_RENDER_TIMEOUT_MS }, () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideTaiga()],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the header and every section anchor', async () => {
    const el = await render('/');
    expect(el.querySelector('app-header')?.textContent).toContain('Janer Vega');
    for (const id of ['about', 'experience', 'skills', 'projects', 'contact']) {
      expect(el.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it('offers Spanish from the English page and vice versa', async () => {
    let el = await render('/');
    expect(el.querySelector('a[hreflang]')?.getAttribute('href')).toBe('/es');
    expect(document.documentElement.lang).toBe('en');

    el = await render('/es');
    expect(el.querySelector('a[hreflang]')?.getAttribute('href')).toBe('/');
    expect(document.documentElement.lang).toBe('es');
  });

  it('shows the not-found page for unknown paths', async () => {
    const el = await render('/nope');
    expect(el.textContent).toContain('Page not found');
  });
});
