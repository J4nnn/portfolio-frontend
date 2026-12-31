import { SITE_CONFIG } from '../../core/config';
import { AppLang, LANG_PATH } from '../../core/translations';

interface ProjectDate {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  icon: string;
}

type ProjectDateRange =
  | { end: ProjectDate; ongoing?: never }
  | { end?: never; ongoing: string }
  | { end?: never; ongoing?: never };

export type ProjectText = {
  id: string;
  title: string;
  context: string;
  description: string;
  highlights: readonly string[];
  tags: readonly string[];
  links?: readonly ProjectLink[];
  start: ProjectDate;
} & ProjectDateRange;

export interface ProjectsText {
  title: string;
  moreGithub: string;
  details: string;
  highlightsHeading: string;
  stackHeading: string;
  close: string;
  projects: readonly ProjectText[];
}

export const PROJECTS_I18N: Record<AppLang, ProjectsText> = {
  en: {
    title: 'Projects',
    moreGithub: 'More on GitHub',
    details: 'Details',
    highlightsHeading: 'Highlights',
    stackHeading: 'Technologies',
    close: 'Close',
    projects: [
      {
        id: 'coma',
        title: 'COMA',
        context: 'Calumet research & development group · Universidad Industrial de Santander',
        start: { value: '2025-09', label: 'Sep 2025' },
        ongoing: 'Present',
        description:
          'I maintain COMA, the Java and JSP information system used by most UIS faculties to manage theses, news and mass communications. I also contribute to its migration to a modular monolith with Spring Boot, React and Docker.',
        highlights: [
          'Maintain the production Java and JSP system used across most UIS faculties for theses, news and mass communications.',
          'Contribute to the migration toward a modular monolith built with Spring Boot, React and Docker.',
          'Collaborate within the Calumet research and development group at Universidad Industrial de Santander.',
        ],
        tags: ['Java', 'JSP', 'Spring Boot', 'React', 'Docker'],
      },
      {
        id: 'datos-a-la-u',
        title: 'Datos a la U',
        context: 'National competition · MinTIC · 3rd place nationwide',
        start: { value: '2024', label: '2024' },
        description:
          'Earned 3rd place nationwide in MinTIC’s Datos a la U challenge, turning public data into an actionable software and data-analysis solution representing UIS.',
        highlights: [
          'Achieved 3rd place nationwide in MinTIC’s Datos a la U competition representing UIS.',
          'Turned public data into an actionable software and data-analysis solution using Python and SQL.',
        ],
        tags: ['Python', 'SQL', 'Data Analysis', 'MinTIC'],
      },
      {
        id: 'sentia',
        title: 'SentIA',
        context: 'Backend developer · AI-based emotional support chatbot',
        start: { value: '2024-10', label: 'Oct 2024' },
        end: { value: '2024-11', label: 'Nov 2024' },
        description:
          'I developed the chatbot backend with FastAPI and Firebase, designing API endpoints and handling application data.',
        highlights: [
          'Developed the backend for an AI-based emotional support chatbot using Python and FastAPI.',
          'Designed API endpoints and handled application data with Firebase.',
        ],
        tags: ['FastAPI', 'Firebase', 'Python'],
      },
      {
        id: 'sudoku',
        title: 'Sudoku',
        context: 'Personal project · Web game',
        start: { value: '2026-12', label: 'Dec 2026' },
        description:
          'A free Sudoku game that runs entirely in the browser: three levels, a daily puzzle shared by every player, notes, hints and statistics, in English and Spanish.',
        highlights: [
          'Generates every puzzle in a Web Worker and grades it by the techniques needed to solve it, so none requires guessing.',
          'Gives everyone the same daily puzzle without a server, by seeding the generator with the date.',
          'Playable with the keyboard alone, with screen reader announcements and saved progress.',
        ],
        tags: ['Angular 22', 'TypeScript', 'Web Workers', 'Taiga UI', 'Vitest'],
        links: [
          {
            label: 'Play',
            url: SITE_CONFIG.sudokuUrl,
            icon: '@tui.external-link',
          },
          {
            label: 'Code',
            url: SITE_CONFIG.sudokuRepoUrl,
            icon: '@tui.github',
          },
        ],
      },
      {
        id: 'portfolio',
        title: 'This portfolio',
        context: 'Personal project · Frontend development',
        start: { value: '2026-11', label: 'Nov 2026' },
        ongoing: 'Present',
        description:
          'A bilingual portfolio built with Angular 22 and Taiga UI. Prerendered pages serve English and Spanish content, with light and dark themes that follow your preference.',
        highlights: [
          'Prerendered bilingual routes (/ and /es) with Angular 22 and dedicated per-language SEO metadata.',
          'Built with Taiga UI 5 and a Gruvbox Material light and dark palette that follows system preference.',
          'Accessible landmarks, keyboard navigation and reduced-motion support.',
        ],
        tags: ['Angular 22', 'Taiga UI', 'Prerendering', 'EN / ES'],
        links: [
          {
            label: 'Live site',
            url: SITE_CONFIG.siteUrl,
            icon: '@tui.external-link',
          },
          {
            label: 'Code',
            url: SITE_CONFIG.portfolioRepoUrl,
            icon: '@tui.github',
          },
        ],
      },
    ],
  },
  es: {
    title: 'Proyectos',
    moreGithub: 'Más en GitHub',
    details: 'Detalles',
    highlightsHeading: 'Aspectos clave',
    stackHeading: 'Tecnologías',
    close: 'Cerrar',
    projects: [
      {
        id: 'coma',
        title: 'COMA',
        context:
          'Grupo de investigación y desarrollo Calumet · Universidad Industrial de Santander',
        start: { value: '2025-09', label: 'Sep 2025' },
        ongoing: 'Actualidad',
        description:
          'Mantengo COMA, el sistema de información en Java y JSP usado por la mayoría de facultades de la UIS para gestionar tesis, noticias y comunicaciones masivas. También participo en su migración a un monolito modular con Spring Boot, React y Docker.',
        highlights: [
          'Mantenimiento del sistema en producción en Java y JSP usado por la mayoría de facultades de la UIS para tesis, noticias y comunicaciones masivas.',
          'Participación en la migración hacia un monolito modular con Spring Boot, React y Docker.',
          'Trabajo colaborativo dentro del grupo de investigación y desarrollo Calumet en la Universidad Industrial de Santander.',
        ],
        tags: ['Java', 'JSP', 'Spring Boot', 'React', 'Docker'],
      },
      {
        id: 'datos-a-la-u',
        title: 'Datos a la U',
        context: 'Competencia nacional · MinTIC · 3.er lugar nacional',
        start: { value: '2024', label: '2024' },
        description:
          'Obtuve el 3.er lugar nacional en el reto Datos a la U de MinTIC, transformando datos públicos en una solución de análisis y software en representación de la UIS.',
        highlights: [
          'Obtención del 3.er lugar nacional en la competencia Datos a la U de MinTIC en representación de la UIS.',
          'Transformación de datos públicos en una solución de software y análisis de datos con Python y SQL.',
        ],
        tags: ['Python', 'SQL', 'Análisis de datos', 'MinTIC'],
      },
      {
        id: 'sentia',
        title: 'SentIA',
        context: 'Desarrollador backend · Chatbot de apoyo emocional basado en IA',
        start: { value: '2024-10', label: 'Oct 2024' },
        end: { value: '2024-11', label: 'Nov 2024' },
        description:
          'Desarrollé el backend del chatbot con FastAPI y Firebase: diseño de endpoints y manejo de los datos de la aplicación.',
        highlights: [
          'Desarrollo del backend para un chatbot de apoyo emocional basado en IA con Python y FastAPI.',
          'Diseño de endpoints API y manejo de los datos de la aplicación con Firebase.',
        ],
        tags: ['FastAPI', 'Firebase', 'Python'],
      },
      {
        id: 'sudoku',
        title: 'Sudoku',
        context: 'Proyecto personal · Juego web',
        start: { value: '2026-12', label: 'Dic 2026' },
        description:
          'Un juego de sudoku gratuito que funciona por completo en el navegador: tres niveles, un sudoku del día igual para todos, notas, pistas y estadísticas, en español e inglés.',
        highlights: [
          'Genera cada sudoku en un Web Worker y lo clasifica según las técnicas necesarias para resolverlo, así que ninguno obliga a adivinar.',
          'Ofrece a todos el mismo sudoku del día sin servidor, porque la fecha es la semilla del generador.',
          'Se puede jugar solo con el teclado, con anuncios para lectores de pantalla y progreso guardado.',
        ],
        tags: ['Angular 22', 'TypeScript', 'Web Workers', 'Taiga UI', 'Vitest'],
        links: [
          {
            label: 'Jugar',
            url: `${SITE_CONFIG.sudokuUrl}${LANG_PATH.es}`,
            icon: '@tui.external-link',
          },
          {
            label: 'Código',
            url: SITE_CONFIG.sudokuRepoUrl,
            icon: '@tui.github',
          },
        ],
      },
      {
        id: 'portfolio',
        title: 'Este portafolio',
        context: 'Proyecto personal · Desarrollo frontend',
        start: { value: '2026-11', label: 'Nov 2026' },
        ongoing: 'Actualidad',
        description:
          'Un portafolio bilingüe hecho con Angular 22 y Taiga UI. Sus páginas prerenderizadas ofrecen contenido en español e inglés, con temas claro y oscuro según tu preferencia.',
        highlights: [
          'Rutas bilingües prerenderizadas (/ y /es) con Angular 22 y metadatos SEO por idioma.',
          'Construido con Taiga UI 5 y paleta Gruvbox Material en modo claro y oscuro según la preferencia del sistema.',
          'Estructura accesible, navegación por teclado y soporte para movimiento reducido.',
        ],
        tags: ['Angular 22', 'Taiga UI', 'Prerenderizado', 'EN / ES'],
        links: [
          {
            label: 'Sitio en vivo',
            url: SITE_CONFIG.siteUrl,
            icon: '@tui.external-link',
          },
          {
            label: 'Código',
            url: SITE_CONFIG.portfolioRepoUrl,
            icon: '@tui.github',
          },
        ],
      },
    ],
  },
};
