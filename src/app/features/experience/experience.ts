import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n.service';
import { AppLang } from '../../core/translations';
import { animateOnScroll, prefersReducedMotion } from '../../core/animations';
import gsap from 'gsap';

export interface ExperienceEntryContent {
  readonly role: string;
  readonly org: string;
  readonly description: string;
}

export interface ExperienceEntry {
  readonly id: string;
  readonly start: string; // Machine-readable format: 'YYYY-MM' or 'YYYY'
  readonly end?: string; // Machine-readable format: 'YYYY-MM' or 'YYYY' (omitted if current)
  readonly current?: boolean;
  readonly en: ExperienceEntryContent;
  readonly es: ExperienceEntryContent;
}

export interface FormattedExperienceEntry {
  readonly id: string;
  readonly role: string;
  readonly org: string;
  readonly start: string;
  readonly end?: string;
  readonly current: boolean;
  readonly dateRange: string;
  readonly description: string;
}

export function formatTimelineDate(dateStr: string, lang: AppLang): string {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  if (parts.length === 1) {
    return `${year}`;
  }
  const month = parseInt(parts[1], 10) - 1;
  const date = new Date(Date.UTC(year, month, 1));
  const locale = lang === 'es' ? 'es-ES' : 'en-US';
  const formatter = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const formatted = formatter.format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

// NOTE: The entries below are sample/placeholder data to be replaced with Janer's real experience entries.
export const EXPERIENCE_ENTRIES: ReadonlyArray<ExperienceEntry> = [
  {
    id: 'frontend-qa',
    start: '2024-03',
    current: true,
    en: {
      role: 'Frontend Developer & QA Assistant (Sample)',
      org: 'Tech Services Partner',
      description:
        'Building responsive web interfaces with Angular and TypeScript, establishing unit test coverage with Vitest, and supporting manual/automated QA pipelines.',
    },
    es: {
      role: 'Desarrollador Frontend y Asistente de QA (Muestra)',
      org: 'Tech Services Partner',
      description:
        'Desarrollo de interfaces web responsivas con Angular y TypeScript, implementación de pruebas unitarias con Vitest y soporte a flujos de QA manual y automatizado.',
    },
  },
  {
    id: 'calumet-research',
    start: '2023-08',
    current: true,
    en: {
      role: 'Undergraduate Thesis Researcher (Sample)',
      org: 'CALUMET Research Group (UIS)',
      description:
        'Architecting the Drive file-storage module for the COMA academic community platform: access control, role permissions, and modular monolith migration from legacy JSP.',
    },
    es: {
      role: 'Investigador de Tesis de Pregrado (Muestra)',
      org: 'Grupo de Investigación CALUMET (UIS)',
      description:
        'Diseño de arquitectura para el módulo Drive de la plataforma comunitaria académica COMA: control de acceso, permisos y migración a monolito modular desde JSP legado.',
    },
  },
  {
    id: 'systems-ta',
    start: '2023-02',
    end: '2023-12',
    en: {
      role: 'Systems Programming Teaching Assistant (Sample)',
      org: 'Universidad Industrial de Santander',
      description:
        'Mentored undergraduate students on C/C++ memory management, POSIX threading concepts, and Linux terminal development during laboratory sessions.',
    },
    es: {
      role: 'Monitor de Programación de Sistemas (Muestra)',
      org: 'Universidad Industrial de Santander',
      description:
        'Acompañamiento a estudiantes en gestión de memoria en C/C++, hilos POSIX y entorno de terminal en Linux durante prácticas de laboratorio.',
    },
  },
  {
    id: 'student-tooling',
    start: '2022-06',
    end: '2022-12',
    en: {
      role: 'Student Tooling Contributor (Sample)',
      org: 'University Computing Initiative',
      description:
        'Contributed to internal student developer tools, automated CLI scripts in Bash and Python, and created documentation for Linux workstation configurations.',
    },
    es: {
      role: 'Colaborador en Herramientas Estudiantiles (Muestra)',
      org: 'Iniciativa de Cómputo Universitario',
      description:
        'Contribución a herramientas para estudiantes, scripts de automatización CLI en Bash y Python y documentación para configuración de estaciones Linux.',
    },
  },
];

@Component({
  selector: 'app-experience',
  imports: [MatIconModule],
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Experience implements AfterViewInit, OnDestroy {
  readonly i18n = inject(I18nService);
  readonly t = this.i18n.t;
  readonly entries: ReadonlyArray<ExperienceEntry> = EXPERIENCE_ENTRIES;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly h2Ref = viewChild<ElementRef<HTMLElement>>('titleHeading');
  private readonly subtitleRef = viewChild<ElementRef<HTMLElement>>('subtitle');
  private readonly itemsRef = viewChildren<ElementRef<HTMLElement>>('timelineItem');
  private ctx: gsap.Context | null = null;

  readonly items = computed<ReadonlyArray<FormattedExperienceEntry>>(() => {
    const lang = this.i18n.currentLang();
    const presentLabel = this.t().experience.present;
    return this.entries.map((entry) => {
      const content = entry[lang];
      const isCurrent = Boolean(entry.current || !entry.end);
      const startFormatted = formatTimelineDate(entry.start, lang);
      const endFormatted = isCurrent ? presentLabel : formatTimelineDate(entry.end!, lang);
      return {
        id: entry.id,
        role: content.role,
        org: content.org,
        start: entry.start,
        end: entry.end,
        current: isCurrent,
        dateRange: `${startFormatted} — ${endFormatted}`,
        description: content.description,
      };
    });
  });

  ngAfterViewInit(): void {
    const root = this.el.nativeElement;
    const h2 = this.h2Ref()?.nativeElement;
    const subtitle = this.subtitleRef()?.nativeElement;
    const items = this.itemsRef().map((item) => item.nativeElement);

    if (prefersReducedMotion() || !h2 || items.length === 0) return;

    gsap.set([h2, ...(subtitle ? [subtitle] : [])], { opacity: 0, x: -44 });
    gsap.set(items, { opacity: 0, y: 28 });

    this.ctx = animateOnScroll(root, () => {
      const tl = gsap.timeline();
      tl.to(h2, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' });
      if (subtitle) {
        tl.to(subtitle, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' }, '-=0.6');
      }
      tl.to(
        items,
        { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', stagger: 0.15 },
        '-=0.45',
      );
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
