import { AppLang } from '../../core/translations';

export interface AboutText {
  title: string;
}

export const ABOUT_I18N: Record<AppLang, AboutText> = {
  en: {
    title: 'About',
  },
  es: {
    title: 'Sobre mí',
  },
};
