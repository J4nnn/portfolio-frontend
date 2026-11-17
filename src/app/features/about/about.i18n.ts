import { AppLang } from '../../core/translations';

export interface AboutFact {
  icon: string;
  label: string;
  value: string;
  detail?: string;
}

export interface AboutText {
  title: string;
  paragraphs: readonly string[];
  factsLabel: string;
  facts: readonly AboutFact[];
}

export const ABOUT_I18N: Record<AppLang, AboutText> = {
  en: {
    title: 'About',
    paragraphs: [
      'I am a final-year Systems Engineering student at Universidad Industrial de Santander (UIS) with hands-on experience in software development and systems administration.',
      'I have worked on production projects within the university and have over 6 years of experience using Linux.',
    ],
    factsLabel: 'Key facts',
    facts: [
      {
        icon: '@tui.graduation-cap',
        label: 'Education',
        value: 'Systems Engineering',
        detail: 'Universidad Industrial de Santander — UIS · 2021 – present',
      },
      {
        icon: '@tui.languages',
        label: 'Languages',
        value: 'Spanish (native), English (B1)',
      },
      {
        icon: '@tui.award',
        label: 'Award',
        value: '3rd place nationwide in "Datos a la U" (MinTIC), 2024',
      },
    ],
  },
  es: {
    title: 'Sobre mí',
    paragraphs: [
      'Soy estudiante de último año de Ingeniería de Sistemas en la Universidad Industrial de Santander (UIS), con experiencia real en desarrollo de software y administración de sistemas.',
      'He trabajado en proyectos de producción dentro de la universidad y cuento con más de 6 años usando Linux.',
    ],
    factsLabel: 'Datos clave',
    facts: [
      {
        icon: '@tui.graduation-cap',
        label: 'Educación',
        value: 'Ingeniería de Sistemas',
        detail: 'Universidad Industrial de Santander — UIS · 2021 – actualidad',
      },
      {
        icon: '@tui.languages',
        label: 'Idiomas',
        value: 'Español (nativo), Inglés (B1)',
      },
      {
        icon: '@tui.award',
        label: 'Reconocimiento',
        value: '3.er lugar nacional en Datos a la U (MinTIC), 2024',
      },
    ],
  },
};
