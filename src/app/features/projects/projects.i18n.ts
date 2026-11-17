import { AppLang } from '../../core/translations';

export interface ProjectsText {
  title: string;
}

export const PROJECTS_I18N: Record<AppLang, ProjectsText> = {
  en: {
    title: 'Projects',
  },
  es: {
    title: 'Proyectos',
  },
};
