import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga, TUI_DARK_MODE, TuiRoot } from '@taiga-ui/core';
import { I18nService } from '../../core/i18n.service';
import { SECTION_IDS } from '../../core/translations';
import { Header } from './header';

// The dropdown renders in Taiga's portal layer, which lives in <tui-root>.
@Component({
  imports: [Header, TuiRoot],
  template: `
    <tui-root>
      <app-header />
      @for (id of sections; track id) {
        <section [id]="id"></section>
      }
    </tui-root>
  `,
})
class Host {
  protected readonly sections = SECTION_IDS;
}

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [
        provideRouter([
          { path: 'es', children: [] },
          { path: '**', children: [] },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function render(url: string) {
    const fixture = TestBed.createComponent(Host);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector<HTMLButtonElement>('button.menu');
    const open = async (): Promise<string[][]> => {
      button?.click();
      fixture.detectChanges();
      await fixture.whenStable();
      return Array.from(el.querySelectorAll('tui-dropdown a[tuiOption]'), (a) => [
        a.textContent?.trim() ?? '',
        a.getAttribute('href') ?? '',
      ]);
    };
    return { fixture, el, button, open };
  }

  function stubIntersectionObserver() {
    let callback: ObserverCallback | undefined;
    let observed: Element[] = [];
    let disconnected = 0;

    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: ObserverCallback) {
          callback = cb;
        }
        observe(element: Element): void {
          observed.push(element);
        }
        disconnect(): void {
          disconnected += 1;
          observed = [];
        }
      },
    );

    return {
      trigger: (entries: Partial<IntersectionObserverEntry>[]) => callback?.(entries),
      get observed() {
        return observed;
      },
      get disconnected() {
        return disconnected;
      },
    };
  }

  it('renders a header landmark with brand, desktop nav and a closed menu button', async () => {
    const { el, button } = await render('/');
    expect(el.querySelector('header')).not.toBeNull();
    const brand = el.querySelector('a.brand');
    expect(brand?.getAttribute('href')).toBe('/');
    expect(brand?.textContent.trim()).toBe('j4nn.dev');
    expect(brand?.getAttribute('aria-label')).toBe('j4nn.dev, home');
    expect(el.querySelectorAll('nav.nav a')).toHaveLength(5);
    expect(button?.textContent).toContain('Open the section menu');
    expect(button?.getAttribute('aria-expanded')).not.toBe('true');
    expect(el.querySelector('tui-dropdown')).toBeNull();
  });

  it('lists every section in a labelled menu and closes on item click', async () => {
    const { fixture, el, button, open } = await render('/');
    expect(await open()).toEqual([
      ['About', '/#about'],
      ['Experience', '/#experience'],
      ['Skills', '/#skills'],
      ['Projects', '/#projects'],
      ['Contact', '/#contact'],
    ]);
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('tui-dropdown')?.getAttribute('aria-label')).toBe('Sections');

    el.querySelector<HTMLAnchorElement>('tui-dropdown a[tuiOption]')?.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(button?.getAttribute('aria-expanded')).not.toBe('true');
  });

  it('relabels the button while the menu is open', async () => {
    const { button, open } = await render('/');
    await open();
    expect(button?.textContent).toContain('Close the section menu');
    expect(button?.title).toBe('Close the section menu');
  });

  it('lists the Spanish sections on /es', async () => {
    const { el, button, open } = await render('/es');
    expect(button?.textContent).toContain('Abrir el menú de secciones');
    const links = await open();
    expect(links).toHaveLength(5);
    expect(links[0]).toEqual(['Sobre mí', '/es#about']);
    expect(el.querySelector('tui-dropdown')?.getAttribute('aria-label')).toBe('Secciones');
  });

  it('remembers the chosen language when clicking the language switch', async () => {
    const remember = vi.spyOn(TestBed.inject(I18nService), 'rememberChoice');
    const { el } = await render('/');
    const langLink = el.querySelector<HTMLAnchorElement>('a.lang')!;
    expect(langLink.getAttribute('href')).toBe('/es');
    langLink.click();
    expect(remember).toHaveBeenCalledWith('es');
  });

  it('toggles dark mode and updates the theme button label', async () => {
    const darkMode = TestBed.inject(TUI_DARK_MODE);
    darkMode.set(false);
    const { fixture, el } = await render('/');
    const buttons = el.querySelectorAll<HTMLButtonElement>('button[tuiIconButton]');
    const themeButton = buttons[buttons.length - 1];

    expect(themeButton.textContent).toContain('Switch to dark theme');
    themeButton.click();
    fixture.detectChanges();

    expect(darkMode()).toBe(true);
    expect(themeButton.textContent).toContain('Switch to light theme');
  });

  describe('scrollspy', () => {
    it('marks the intersecting section in desktop nav and mobile menu, then clears at top', async () => {
      const io = stubIntersectionObserver();
      const scrollY = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(600);
      const { fixture, el, open } = await render('/');

      expect(io.observed.map((node) => node.id)).toEqual([...SECTION_IDS]);

      const skillsSection = el.querySelector('#skills')!;
      io.trigger([{ target: skillsSection, isIntersecting: true }]);
      fixture.detectChanges();

      const navLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('nav.nav a'));
      const activeNav = navLinks.filter((link) => link.getAttribute('aria-current') === 'location');
      expect(activeNav).toHaveLength(1);
      expect(activeNav[0].getAttribute('href')).toBe('/#skills');
      expect(activeNav[0].getAttribute('data-state')).toBe('active');

      await open();
      const menuLinks = Array.from(
        el.querySelectorAll<HTMLAnchorElement>('tui-dropdown a[tuiOption]'),
      );
      const activeMenu = menuLinks.filter(
        (link) => link.getAttribute('aria-current') === 'location',
      );
      expect(activeMenu).toHaveLength(1);
      expect(activeMenu[0].getAttribute('href')).toBe('/#skills');

      // Leaving the section mid-page keeps the last active indicator without flickering.
      io.trigger([{ target: skillsSection, isIntersecting: false }]);
      fixture.detectChanges();
      expect(activeNav[0].getAttribute('aria-current')).toBe('location');

      // Back at the top of the page (hero), the active indicator clears.
      scrollY.mockReturnValue(0);
      io.trigger([{ target: skillsSection, isIntersecting: false }]);
      fixture.detectChanges();
      expect(el.querySelector('nav.nav a[aria-current="location"]')).toBeNull();
    });

    it('clears the indicator on non-home routes and disconnects on destroy', async () => {
      const io = stubIntersectionObserver();
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(600);
      const { fixture, el } = await render('/');

      io.trigger([{ target: el.querySelector('#about')!, isIntersecting: true }]);
      fixture.detectChanges();
      expect(el.querySelector('nav.nav a[aria-current="location"]')?.getAttribute('href')).toBe(
        '/#about',
      );

      await TestBed.inject(Router).navigateByUrl('/not-found');
      await fixture.whenStable();
      expect(el.querySelector('nav.nav a[aria-current="location"]')).toBeNull();
      expect(io.observed).toEqual([]);

      await TestBed.inject(Router).navigateByUrl('/');
      await fixture.whenStable();
      expect(io.observed).toHaveLength(SECTION_IDS.length);

      const disconnectsBefore = io.disconnected;
      fixture.destroy();
      expect(io.disconnected).toBeGreaterThan(disconnectsBefore);
      expect(io.observed).toEqual([]);
    });
  });
});
