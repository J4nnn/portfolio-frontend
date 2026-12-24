import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga, TUI_DARK_MODE, TuiRoot } from '@taiga-ui/core';
import { I18nService } from '../../core/i18n.service';
import { Header } from './header';

// The dropdown renders in Taiga's portal layer, which lives in <tui-root>.
@Component({
  imports: [Header, TuiRoot],
  template: '<tui-root><app-header /></tui-root>',
})
class Host {}

describe('Header', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([{ path: 'es', children: [] }]), provideTaiga()],
    }).compileComponents();
  });

  afterEach(() => {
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

  it('renders a header landmark with brand, desktop nav and a closed menu button', async () => {
    const { el, button } = await render('/');
    expect(el.querySelector('header')).not.toBeNull();
    expect(el.querySelector('a.brand')?.getAttribute('href')).toBe('/');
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
});
