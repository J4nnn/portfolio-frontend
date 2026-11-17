import { AppLang } from '../../core/translations';

export interface ContactText {
  title: string;
}

export const CONTACT_I18N: Record<AppLang, ContactText> = {
  en: {
    title: 'Contact',
  },
  es: {
    title: 'Contacto',
  },
};
