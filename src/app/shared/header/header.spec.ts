import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga, TuiRoot } from '@taiga-ui/core';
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
    return { el, button, open };
  }

  it('renders a closed menu button', async () => {
    const { el, button } = await render('/');
    expect(button?.textContent).toContain('Open the section menu');
    expect(button?.getAttribute('aria-expanded')).not.toBe('true');
    expect(el.querySelector('tui-dropdown')).toBeNull();
  });

  it('lists every section when the menu opens', async () => {
    const { button, open } = await render('/');
    expect(await open()).toEqual([
      ['About', '/#about'],
      ['Experience', '/#experience'],
      ['Skills', '/#skills'],
      ['Projects', '/#projects'],
      ['Contact', '/#contact'],
    ]);
    expect(button?.getAttribute('aria-expanded')).toBe('true');
  });

  it('relabels the button while the menu is open', async () => {
    const { button, open } = await render('/');
    await open();
    expect(button?.textContent).toContain('Close the section menu');
    expect(button?.title).toBe('Close the section menu');
  });

  it('lists the Spanish sections on /es', async () => {
    const { button, open } = await render('/es');
    expect(button?.textContent).toContain('Abrir el menú de secciones');
    const links = await open();
    expect(links).toHaveLength(5);
    expect(links[0]).toEqual(['Sobre mí', '/es#about']);
  });
});
