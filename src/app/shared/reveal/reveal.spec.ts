import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal';

@Component({
  imports: [Reveal],
  template: '<div appReveal><section class="section"><a href="#">Link</a></section></div>',
})
class Host {}

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;

describe('Reveal', () => {
  let callback: Callback | undefined;
  let observed: Element[];
  let reducedMotion: boolean;
  let top: number;

  beforeEach(() => {
    callback = undefined;
    observed = [];
    reducedMotion = false;
    top = 2000;

    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: Callback) {
          callback = cb;
        }
        observe(element: Element): void {
          observed.push(element);
        }
        disconnect(): void {
          observed = [];
        }
      },
    );
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) => ({ matches: reducedMotion, media: query }) as MediaQueryList,
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ top }) as DOMRect,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[appReveal]')!;
    return { fixture, host };
  }

  it('hides a section below the fold and reveals it once it scrolls into view', async () => {
    const { host } = await render();
    expect(host.classList).toContain('reveal');
    expect(host.classList).not.toContain('reveal--visible');
    expect(observed).toEqual([host]);

    callback?.([{ isIntersecting: false }]);
    expect(host.classList).not.toContain('reveal--visible');

    callback?.([{ isIntersecting: true }]);
    expect(host.classList).toContain('reveal--visible');
    expect(observed).toEqual([]);
  });

  it('reveals immediately when focus enters a hidden section', async () => {
    const { host } = await render();
    host.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(host.classList).toContain('reveal--visible');
    expect(observed).toEqual([]);
  });

  it('disconnects the observer when destroyed before intersecting', async () => {
    const { fixture, host } = await render();
    expect(observed).toEqual([host]);
    fixture.destroy();
    expect(observed).toEqual([]);
  });

  it('leaves a section that is already on screen alone', async () => {
    top = 100;
    const { host } = await render();
    expect(host.classList).not.toContain('reveal');
    expect(observed).toEqual([]);
  });

  it('does nothing when the visitor prefers reduced motion', async () => {
    reducedMotion = true;
    const { host } = await render();
    expect(host.classList).not.toContain('reveal');
    expect(observed).toEqual([]);
  });

  it('does nothing when IntersectionObserver is unavailable', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { host } = await render();
    expect(host.classList).not.toContain('reveal');
  });
});
