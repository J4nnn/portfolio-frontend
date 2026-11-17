import { AppLang } from '../../core/translations';

export type SkillCategoryId = 'languages' | 'databases' | 'frameworks' | 'tools';

export interface SkillCategory {
  readonly id: SkillCategoryId;
  readonly icon: string;
  readonly items: readonly string[];
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: 'languages',
    icon: '@tui.code',
    items: ['Python', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    id: 'databases',
    icon: '@tui.database',
    items: ['PostgreSQL', 'MongoDB'],
  },
  {
    id: 'frameworks',
    icon: '@tui.layers',
    items: ['Django', 'FastAPI', 'Angular'],
  },
  {
    id: 'tools',
    icon: '@tui.wrench',
    items: ['Docker', 'Git / GitHub', 'Linux'],
  },
];

export interface SkillsText {
  readonly title: string;
  readonly categories: Readonly<Record<SkillCategoryId, string>>;
}

export const SKILLS_I18N: Record<AppLang, SkillsText> = {
  en: {
    title: 'Skills',
    categories: {
      languages: 'Languages',
      databases: 'Databases',
      frameworks: 'Frameworks',
      tools: 'Tools',
    },
  },
  es: {
    title: 'Habilidades',
    categories: {
      languages: 'Lenguajes',
      databases: 'Bases de datos',
      frameworks: 'Frameworks',
      tools: 'Herramientas',
    },
  },
};
