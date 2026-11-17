import { AppLang } from '../../core/translations';

export interface SkillsText {
  title: string;
}

export const SKILLS_I18N: Record<AppLang, SkillsText> = {
  en: {
    title: 'Skills',
  },
  es: {
    title: 'Habilidades',
  },
};
