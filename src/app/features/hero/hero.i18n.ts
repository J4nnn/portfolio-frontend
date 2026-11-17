import { AppLang } from '../../core/translations';

export interface HeroText {
  role: string;
  intro: string;
  location: string;
  portraitAlt: string;
  contactCta: string;
  projectsCta: string;
  profiles: string;
  github: string;
  linkedin: string;
  newTab: string;
}

export const HERO_I18N: Record<AppLang, HeroText> = {
  en: {
    role: 'Systems Engineering student · Software developer',
    intro:
      'Final-year Systems Engineering student at UIS, with real-world experience in software development and systems administration.',
    location: 'Bucaramanga, Colombia',
    portraitAlt: 'Portrait of Janer Vega, smiling',
    contactCta: 'Get in touch',
    projectsCta: 'View projects',
    profiles: 'Profiles',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    newTab: '(opens in a new tab)',
  },
  es: {
    role: 'Estudiante de Ingeniería de Sistemas · Desarrollador de software',
    intro:
      'Estudiante de último año de Ingeniería de Sistemas en la UIS, con experiencia real en desarrollo de software y administración de sistemas.',
    location: 'Bucaramanga, Colombia',
    portraitAlt: 'Retrato de Janer Vega sonriendo',
    contactCta: 'Contáctame',
    projectsCta: 'Ver proyectos',
    profiles: 'Perfiles',
    github: 'GitHub',
    linkedin: 'LinkedIn',
    newTab: '(se abre en una pestaña nueva)',
  },
};
