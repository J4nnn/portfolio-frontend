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

  it('shows the copyright and a link to the top, without repeating the sections', async () => {
    const el = await render('/');
    const links = el.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].textContent.trim()).toBe('Back to top');
    expect(links[0].getAttribute('href')).toBe('/#top');
    expect(el.textContent).toContain(`© ${new Date().getFullYear()} Janer Vega`);
  });

  it('stays on the Spanish page from /es', async () => {
    const el = await render('/es');
    const top = el.querySelector('footer a');
    expect(top?.textContent?.trim()).toBe('Volver arriba');
    expect(top?.getAttribute('href')).toBe('/es#top');
  });

  it('scrolls to the top when clicking Back to top', async () => {
    const scroll = vi.spyOn(TestBed.inject(ViewportScroller), 'scrollToPosition');
    const el = await render('/');
    el.querySelector<HTMLAnchorElement>('footer a')?.click();
    expect(scroll).toHaveBeenCalledWith([0, 0]);
  });
});
