import { AppLang } from '../../core/translations';

export type SkillCategoryId = 'languages' | 'databases' | 'frameworks' | 'tools';

/** A skill chip. `name` is a product name (the same in both languages); `icon` is its logo. */
export interface SkillItem {
  readonly name: string;
  readonly icon: string;
}

export interface SkillCategory {
  readonly id: SkillCategoryId;
  readonly icon: string;
  readonly items: readonly SkillItem[];
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  {
    id: 'languages',
    icon: '@tui.code',
    items: [
      { name: 'Python', icon: '@tui.si-python' },
      { name: 'JavaScript', icon: '@tui.si-javascript' },
      { name: 'TypeScript', icon: '@tui.si-typescript' },
      // SQL is a language, not a product: no logo, Lucide's generic database glyph.
      { name: 'SQL', icon: '@tui.database' },
    ],
  },
  {
    id: 'databases',
    icon: '@tui.database',
    items: [
      { name: 'PostgreSQL', icon: '@tui.si-postgresql' },
      { name: 'MongoDB', icon: '@tui.si-mongodb' },
    ],
  },
  {
    id: 'frameworks',
    icon: '@tui.layers',
    items: [
      { name: 'Django', icon: '@tui.si-django' },
      { name: 'FastAPI', icon: '@tui.si-fastapi' },
      { name: 'Angular', icon: '@tui.si-angular' },
      { name: 'Odoo', icon: '@tui.si-odoo' },
    ],
  },
  {
    id: 'tools',
    icon: '@tui.wrench',
    items: [
      { name: 'Docker', icon: '@tui.si-docker' },
      { name: 'Git / GitHub', icon: '@tui.si-git' },
      { name: 'Linux', icon: '@tui.si-linux' },
    ],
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
