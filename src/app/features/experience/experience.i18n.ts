import { AppLang } from '../../core/translations';

export interface ExperienceText {
  title: string;
}

export const EXPERIENCE_I18N: Record<AppLang, ExperienceText> = {
  en: {
    title: 'Experience',
  },
  es: {
    title: 'Experiencia',
  },
};
