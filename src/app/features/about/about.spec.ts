import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { About } from './about';

describe('About', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [About],
      providers: [
        provideRouter([
          { path: '', component: About },
          { path: 'es', component: About },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(About);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the summary and key facts in English', async () => {
    const el = await render('/');
    expect(el.querySelector('#about-title')?.textContent).toContain('About');
    expect(el.textContent).toContain('final-year Systems Engineering student');
    expect(el.textContent).toContain('production university systems');
    expect(el.textContent).toContain('over 6 years of experience using Linux');
    expect(el.textContent).toContain('Universidad Industrial de Santander — UIS');
    expect(el.textContent).toContain('2021 – present');
    expect(el.textContent).toContain('Spanish (native), English (B1)');
    expect(el.textContent).toContain('3rd place nationwide in "Datos a la U" (MinTIC), 2024');
    expect(el.querySelectorAll('.about__facts > li').length).toBe(3);
  });

  it('renders the summary and key facts in Spanish after navigating to /es', async () => {
    const el = await render('/es');
    expect(el.querySelector('#about-title')?.textContent).toContain('Sobre mí');
    expect(el.textContent).toContain('estudiante de último año de Ingeniería de Sistemas');
    expect(el.textContent).toContain('sistemas en producción dentro de la universidad');
    expect(el.textContent).toContain('más de 6 años usando Linux');
    expect(el.textContent).toContain('Universidad Industrial de Santander — UIS');
    expect(el.textContent).toContain('2021 – actualidad');
    expect(el.textContent).toContain('Español (nativo), inglés (B1)');
    expect(el.textContent).toContain('3.er lugar nacional en "Datos a la U" (MinTIC), 2024');
    expect(el.querySelectorAll('.about__facts > li').length).toBe(3);
  });
});
