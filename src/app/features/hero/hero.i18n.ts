import { AppLang } from '../../core/translations';

export interface HeroText {
  availability: string;
  role: string;
  intro: string;
  location: string;
  portraitAlt: string;
  contactCta: string;
  projectsCta: string;
  downloadCv: string;
  profiles: string;
  github: string;
  linkedin: string;
}

export const HERO_I18N: Record<AppLang, HeroText> = {
  en: {
    availability: 'Open to software engineering roles',
    role: 'Systems Engineering student · Software developer',
    intro:
      'I build full-stack web applications, backend APIs and reliable Linux-backed systems — from institutional platforms to custom Odoo modules.',
    location: 'Bucaramanga, Colombia',
    portraitAlt: 'Portrait of Janer Vega, smiling',
    contactCta: 'Get in touch',
    projectsCta: 'View projects',
    downloadCv: 'Download CV',
    profiles: 'Profiles',
    github: 'GitHub',
    linkedin: 'LinkedIn',
  },
  es: {
    availability: 'Disponible para roles de ingeniería de software',
    role: 'Estudiante de Ingeniería de Sistemas · Desarrollador de software',
    intro:
      'Construyo aplicaciones web full-stack, APIs backend y sistemas confiables sobre Linux: desde plataformas institucionales hasta módulos personalizados de Odoo.',
    location: 'Bucaramanga, Colombia',
    portraitAlt: 'Retrato de Janer Vega sonriendo',
    contactCta: 'Contáctame',
    projectsCta: 'Ver proyectos',
    downloadCv: 'Descargar CV',
    profiles: 'Perfiles',
    github: 'GitHub',
    linkedin: 'LinkedIn',
  },
};
