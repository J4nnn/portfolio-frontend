import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { App } from './app';
import { routes } from './app.routes';
import { provideAppIcons } from './core/icons';

// These specs render the whole routed page (every section, lazily loaded). The first
// render compiles all of it, which can exceed Vitest's 5s default on a busy machine.
const PAGE_RENDER_TIMEOUT_MS = 20_000;

describe('App', { timeout: PAGE_RENDER_TIMEOUT_MS }, () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideTaiga(), provideAppIcons()],
    }).compileComponents();
  });

  async function render(url: string) {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders the skip link, header and every section anchor', async () => {
    const { el } = await render('/');
    expect(el.querySelector('a.skip-link')?.getAttribute('href')).toBe('/#main');
    expect(el.querySelector('main#main')).not.toBeNull();
    expect(el.querySelector('app-header')?.textContent).toContain('j4nn.dev');
    for (const id of ['about', 'experience', 'skills', 'projects', 'contact']) {
      expect(el.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it('offers Spanish from the English page and vice versa', async () => {
    const { fixture, el } = await render('/');
    expect(el.querySelector('a[hreflang]')?.getAttribute('href')).toBe('/es');
    expect(document.documentElement.lang).toBe('en');

    await TestBed.inject(Router).navigateByUrl('/es');
    await fixture.whenStable();
    expect(el.querySelector('a[hreflang]')?.getAttribute('href')).toBe('/');
    expect(document.documentElement.lang).toBe('es');
  });

  describe('for a first Spanish-speaking visitor', () => {
    beforeEach(() => {
      localStorage.clear();
      vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-CO');
    });

    afterEach(() => vi.restoreAllMocks());

    it('opens /es instead of /, keeping the query and fragment', async () => {
      await render('/?ref=cv#projects');
      expect(TestBed.inject(Router).url).toBe('/es?ref=cv#projects');
    });

    it('stays on an unknown address', async () => {
      const { el } = await render('/nope');
      expect(TestBed.inject(Router).url).toBe('/nope');
      expect(el.textContent).toContain('Page not found');
    });
  });

  it('shows the localized not-found page for unknown paths', async () => {
    const { fixture, el } = await render('/nope');
    expect(el.textContent).toContain('Page not found');

    await TestBed.inject(Router).navigateByUrl('/es/nope');
    await fixture.whenStable();
    expect(el.textContent).toContain('Página no encontrada');
  });
});
