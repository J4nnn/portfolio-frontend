import { AppLang } from '../../core/translations';

interface ProjectDate {
  value: string;
  label: string;
}

type ProjectText = {
  id: string;
  title: string;
  context: string;
  description: string;
  tags: readonly string[];
  start: ProjectDate;
} & ({ end: ProjectDate; ongoing?: never } | { end?: never; ongoing: string });

export interface ProjectsText {
  title: string;
  moreGithub: string;
  projects: readonly ProjectText[];
}

export const PROJECTS_I18N: Record<AppLang, ProjectsText> = {
  en: {
    title: 'Projects',
    moreGithub: 'More on GitHub',
    projects: [
      {
        id: 'coma',
        title: 'COMA',
        context: 'Calumet research & development group · Universidad Industrial de Santander',
        start: { value: '2025-09', label: 'Sep 2025' },
        ongoing: 'Present',
        description:
          'I maintain COMA, the Java and JSP information system used by most UIS faculties to manage theses, news and mass communications. I also contribute to its migration to a modular monolith with Spring Boot, React and Docker.',
        tags: ['Java', 'JSP', 'Spring Boot', 'React', 'Docker'],
      },
      {
        id: 'sentia',
        title: 'SentIA',
        context: 'Backend developer · AI-based emotional support chatbot',
        start: { value: '2024-10', label: 'Oct 2024' },
        end: { value: '2024-11', label: 'Nov 2024' },
        description:
          'I developed the chatbot backend with FastAPI and Firebase, designing API endpoints and handling application data.',
        tags: ['FastAPI', 'Firebase', 'Python'],
      },
      {
        id: 'portfolio',
        title: 'This portfolio',
        context: 'Personal project · Frontend development',
        start: { value: '2026-11', label: 'Nov 2026' },
        ongoing: 'Present',
        description:
          'A bilingual portfolio built with Angular 22 and Taiga UI. Prerendered pages serve English and Spanish content, with light and dark themes that follow your preference.',
        tags: ['Angular 22', 'Taiga UI', 'Prerendering', 'EN / ES'],
      },
    ],
  },
  es: {
    title: 'Proyectos',
    moreGithub: 'Más en GitHub',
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
        tags: ['Java', 'JSP', 'Spring Boot', 'React', 'Docker'],
      },
      {
        id: 'sentia',
        title: 'SentIA',
        context: 'Desarrollador backend · Chatbot de apoyo emocional basado en IA',
        start: { value: '2024-10', label: 'Oct 2024' },
        end: { value: '2024-11', label: 'Nov 2024' },
        description:
          'Desarrollé el backend del chatbot con FastAPI y Firebase: diseño de endpoints y manejo de los datos de la aplicación.',
        tags: ['FastAPI', 'Firebase', 'Python'],
      },
      {
        id: 'portfolio',
        title: 'Este portafolio',
        context: 'Proyecto personal · Desarrollo frontend',
        start: { value: '2026-11', label: 'Nov 2026' },
        ongoing: 'Actualidad',
        description:
          'Un portafolio bilingüe hecho con Angular 22 y Taiga UI. Sus páginas prerenderizadas ofrecen contenido en español e inglés, con temas claro y oscuro según tu preferencia.',
        tags: ['Angular 22', 'Taiga UI', 'Prerenderizado', 'EN / ES'],
      },
    ],
  },
};
