export type AppLang = 'en' | 'es';

export const LANGS: readonly AppLang[] = ['en', 'es'];

/** Route path prefix for each language: English lives at the root, Spanish under /es. */
export const LANG_PATH: Record<AppLang, string> = { en: '/', es: '/es' };

/** Page sections, in order. Each id is the anchor of a section on the home page. */
export const SECTION_IDS = ['about', 'experience', 'skills', 'projects', 'contact'] as const;
type SectionId = (typeof SECTION_IDS)[number];

/**
 * Strings for the shell (header, footer, meta) and the not-found page. Each home
 * section keeps its own dictionary next to its component (`features/<id>/<id>.i18n.ts`).
 */
export interface Translations {
  meta: {
    title: string;
    description: string;
    locale: string;
    ogImageAlt: string;
  };
  header: {
    skipToContent: string;
    home: string;
    nav: string;
    sections: Record<SectionId, string>;
    openMenu: string;
    closeMenu: string;
    langSwitch: string;
    toLight: string;
    toDark: string;
  };
  footer: {
    nav: string;
    backToTop: string;
    builtWith: string;
  };
  /** Read by screen readers after the text of links that open a new tab. */
  newTab: string;
  notFound: {
    title: string;
    message: string;
    back: string;
  };
}

export const translations: Record<AppLang, Translations> = {
  en: {
    meta: {
      title: 'Janer Vega — Systems Engineering student at UIS',
      description:
        'Janer Vega — final-year Systems Engineering student at the Universidad Industrial de Santander (UIS) in Bucaramanga, with hands-on experience in software development and systems administration.',
      locale: 'en_US',
      ogImageAlt: "Janer Vega's site banner",
    },
    header: {
      skipToContent: 'Skip to main content',
      home: 'Janer Vega, home',
      nav: 'Sections',
      sections: {
        about: 'About',
        experience: 'Experience',
        skills: 'Skills',
        projects: 'Projects',
        contact: 'Contact',
      },
      openMenu: 'Open the section menu',
      closeMenu: 'Close the section menu',
      langSwitch: 'Leer en español',
      toLight: 'Switch to light theme',
      toDark: 'Switch to dark theme',
    },
    footer: {
      nav: 'Footer',
      backToTop: 'Back to top',
      builtWith: 'Built with Angular and Taiga UI.',
    },
    newTab: '(opens in a new tab)',
    notFound: {
      title: 'Page not found',
      message: 'There is nothing at this address.',
      back: 'Back to the home page',
    },
  },
  es: {
    meta: {
      title: 'Janer Vega — Estudiante de Ingeniería de Sistemas en la UIS',
      description:
        'Janer Vega — estudiante de último año de Ingeniería de Sistemas en la Universidad Industrial de Santander (UIS), en Bucaramanga, con experiencia real en desarrollo de software y administración de sistemas.',
      locale: 'es_CO',
      ogImageAlt: 'Portada del sitio de Janer Vega',
    },
    header: {
      skipToContent: 'Ir al contenido principal',
      home: 'Janer Vega, inicio',
      nav: 'Secciones',
      sections: {
        about: 'Sobre mí',
        experience: 'Experiencia',
        skills: 'Habilidades',
        projects: 'Proyectos',
        contact: 'Contacto',
      },
      openMenu: 'Abrir el menú de secciones',
      closeMenu: 'Cerrar el menú de secciones',
      langSwitch: 'Read in English',
      toLight: 'Cambiar a tema claro',
      toDark: 'Cambiar a tema oscuro',
    },
    footer: {
      nav: 'Pie de página',
      backToTop: 'Volver arriba',
      builtWith: 'Hecho con Angular y Taiga UI.',
    },
    newTab: '(se abre en una pestaña nueva)',
    notFound: {
      title: 'Página no encontrada',
      message: 'No hay nada en esta dirección.',
      back: 'Volver al inicio',
    },
  },
};
