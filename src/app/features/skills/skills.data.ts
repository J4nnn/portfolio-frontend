// ─── Skills Data ─────────────────────────────────────────────────────────────
// Edit this file to update your skill categories and individual skills.
// The component reads from this array — no template changes needed.

export interface Skill {
  name: string;
}

export interface SkillCategory {
  name:   string;
  icon:   string;   // Material icon name shown in the category card header
  skills: Skill[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    name: 'Languages',
    icon: 'code',
    skills: [
      { name: 'TypeScript' },
      { name: 'JavaScript' },
      { name: 'Python' },
      { name: 'HTML5' },
      { name: 'CSS / SCSS' },
      { name: 'SQL' },
    ],
  },
  {
    name: 'Frameworks & Libraries',
    icon: 'layers',
    skills: [
      { name: 'Angular' },
      { name: 'Angular Material' },
      { name: 'Node.js' },
      { name: 'Express' },
      { name: 'RxJS' },
      { name: 'Fastify' },
    ],
  },
  {
    name: 'Tools & Platforms',
    icon: 'build',
    skills: [
      { name: 'Git & GitHub' },
      { name: 'Docker' },
      { name: 'Linux' },
      { name: 'Vite' },
      { name: 'Vitest' },
      { name: 'VS Code' },
    ],
  },
  {
    name: 'Design & UX',
    icon: 'palette',
    skills: [
      { name: 'Figma' },
      { name: 'Responsive Design' },
      { name: 'Accessibility (WCAG)' },
      { name: 'Design Systems' },
      { name: 'Material Design 3' },
    ],
  },
];
