import { AppLang } from '../../core/translations';

interface AboutFact {
  id: string;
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
      'I have worked on production university systems across development, QA and infrastructure, and have over 6 years of experience using Linux.',
    ],
    factsLabel: 'Key facts',
    facts: [
      {
        id: 'education',
        icon: '@tui.graduation-cap',
        label: 'Education',
        value: 'Systems Engineering',
        detail: 'Universidad Industrial de Santander — UIS · 2021 – present',
      },
      {
        id: 'languages',
        icon: '@tui.languages',
        label: 'Languages',
        value: 'Spanish (native), English (B1)',
      },
      {
        id: 'award',
        icon: '@tui.award',
        label: 'Award',
        value: '3rd place nationwide in "Datos a la U" (MinTIC), 2024',
      },
    ],
  },
  es: {
    title: 'Sobre mí',
    paragraphs: [
      'Soy estudiante de último año de Ingeniería de Sistemas en la Universidad Industrial de Santander (UIS), con experiencia práctica en desarrollo de software y administración de sistemas.',
      'He trabajado en sistemas en producción dentro de la universidad, pasando por desarrollo, QA e infraestructura, y llevo más de 6 años usando Linux.',
    ],
    factsLabel: 'Datos clave',
    facts: [
      {
        id: 'education',
        icon: '@tui.graduation-cap',
        label: 'Educación',
        value: 'Ingeniería de Sistemas',
        detail: 'Universidad Industrial de Santander — UIS · 2021 – actualidad',
      },
      {
        id: 'languages',
        icon: '@tui.languages',
        label: 'Idiomas',
        value: 'Español (nativo), inglés (B1)',
      },
      {
        id: 'award',
        icon: '@tui.award',
        label: 'Reconocimiento',
        value: '3.er lugar nacional en "Datos a la U" (MinTIC), 2024',
      },
    ],
  },
};
