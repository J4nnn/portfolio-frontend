import { AppLang } from '../../core/translations';

export interface HeroText {
  name: string;
  role: string;
}

export const HERO_I18N: Record<AppLang, HeroText> = {
  en: {
    name: 'Janer Vega',
    role: 'Systems Engineering student',
  },
  es: {
    name: 'Janer Vega',
    role: 'Estudiante de Ingeniería de Sistemas',
  },
};
