import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { Experience } from './experience';

describe('Experience', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Experience],
      providers: [
        provideRouter([
          { path: '', component: Experience },
          { path: 'es', component: Experience },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();
  });

  it('renders the four roles newest first with semantic dates in English', async () => {
    const fixture = TestBed.createComponent(Experience);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h2')?.textContent).toBe('Experience');
    expect(Array.from(el.querySelectorAll('h3'), (heading) => heading.textContent)).toEqual([
      'Web Developer',
      'QA Analyst',
      'Front-end Developer',
      'Systems Administrator',
    ]);
    expect(el.querySelectorAll('.timeline__organization')).toHaveLength(4);
    expect(el.textContent).toContain('Bicicletas Milán');
    expect(el.textContent).toContain('Universidad Industrial de Santander');
    expect(el.textContent).toContain('Present');
    expect(el.textContent).toContain('Dec 2026');
    expect(el.textContent).toContain('Odoo');
    expect(el.textContent).toContain('human resources');
    expect(el.textContent).toContain('OpenStack');
    expect(Array.from(el.querySelectorAll('time'), (time) => time.dateTime)).toEqual([
      '2026-12',
      '2026-09',
      '2026-12',
      '2026-02',
      '2026-08',
      '2024-02',
      '2024-05',
    ]);
    expect(el.querySelector('.timeline__entry')?.textContent).toContain('Odoo');
  });

  it('updates roles, descriptions and dates when navigating to Spanish', async () => {
    const fixture = TestBed.createComponent(Experience);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await fixture.whenStable();
    await router.navigateByUrl('/es');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h2')?.textContent).toBe('Experiencia');
    expect(Array.from(el.querySelectorAll('h3'), (heading) => heading.textContent)).toEqual([
      'Desarrollador Web',
      'Analista QA',
      'Desarrollador Front-end',
      'Administrador de Sistemas',
    ]);
    expect(el.textContent).toContain('Bicicletas Milán');
    expect(el.textContent).toContain('Actualidad');
    expect(el.textContent).toContain('Dic 2026');
    expect(el.textContent).toContain('Ago 2026');
    expect(el.textContent).toContain('módulos personalizados de Odoo');
    expect(el.textContent).toContain('Diseño y ejecución de casos de prueba');
    expect(el.textContent).toContain('recursos humanos');
    expect(el.textContent).toContain('estudiantes y docentes');
    expect(el.textContent).toContain('Pruebas');
    expect(el.textContent).not.toContain('Present');
  });
});
