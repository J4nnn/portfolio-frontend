export type AppLang = 'en' | 'es';

export const LANGS: readonly AppLang[] = ['en', 'es'];

/** Route path prefix for each language: English lives at the root, Spanish under /es. */
export const LANG_PATH: Record<AppLang, string> = { en: '/', es: '/es' };

export interface Translations {
  meta: {
    title: string;
    description: string;
    locale: string;
  };
  window: {
    langSwitch: string;
  };
  home: {
    placeholder: string;
  };
  notFound: {
    title: string;
    message: string;
    back: string;
  };
}

export const translations: Record<AppLang, Translations> = {
  en: {
    meta: {
      title: 'Janer Vega — CS student at UIS',
      description:
        'Janer Vega (J4nn) — Computer Science student at the Universidad Industrial de Santander in Bucaramanga. Currently designing the Drive module for COMA with the CALUMET research group.',
      locale: 'en_US',
    },
    window: {
      langSwitch: 'Leer en español',
    },
    home: {
      placeholder: 'Rebuilding this site. Sections coming soon.',
    },
    notFound: {
      title: 'command not found',
      message: 'There is nothing at this path.',
      back: 'cd ~',
    },
  },
  es: {
    meta: {
      title: 'Janer Vega — Estudiante de Ingeniería de Sistemas en la UIS',
      description:
        'Janer Vega (J4nn) — Estudiante de Ingeniería de Sistemas en la Universidad Industrial de Santander, en Bucaramanga. Actualmente diseña el módulo Drive de COMA con el grupo de investigación CALUMET.',
      locale: 'es_CO',
    },
    window: {
      langSwitch: 'Read in English',
    },
    home: {
      placeholder: 'Reconstruyendo este sitio. Pronto llegan las secciones.',
    },
    notFound: {
      title: 'comando no encontrado',
      message: 'No hay nada en esta ruta.',
      back: 'cd ~',
    },
  },
};
