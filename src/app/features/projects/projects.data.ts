// ─── Projects Data ───────────────────────────────────────────────────────────
// Edit this file to add, remove, or update your projects.
// No need to touch the component or template — it reads from this array.

export interface Project {
  title:       string;
  description: string;
  tags:        string[];   // tech stack chips
  github:      string;     // repo URL — replace '#' with the real link
  live:        string | null; // deployed URL, or null to hide the button
  featured:    boolean;    // spans 2 columns on desktop for visual emphasis
}

export const PROJECTS: Project[] = [
  {
    title: 'Portfolio Frontend',
    description:
      'The very site you\'re looking at. Built with Angular 21 and Angular ' +
      'Material M3, featuring a frosted-glass design system, dark mode, ' +
      'SSR, and a modular feature-based architecture.',
    tags:     ['Angular 21', 'TypeScript', 'Angular Material', 'SCSS', 'SSR'],
    github:   '#', // TODO: replace with your repo URL
    live:     '#', // TODO: replace with your deployed URL
    featured: true,
  },
  {
    title: 'Lorem API', // TODO: replace with real project
    description:
      'A RESTful API built with Express and TypeScript. Handles authentication, ' +
      'data validation, and persistent storage. Deployed on Railway with ' +
      'environment-based configuration.',
    tags:     ['Node.js', 'Express', 'TypeScript', 'REST'],
    github:   '#',
    live:     null, // no live demo — only repo link shown
    featured: false,
  },
  {
    title: 'Lorem Dashboard', // TODO: replace with real project
    description:
      'A data visualization dashboard that aggregates metrics from multiple ' +
      'sources and presents them in interactive charts. Built for speed and ' +
      'accessibility.',
    tags:     ['Angular', 'RxJS', 'D3.js', 'TypeScript'],
    github:   '#',
    live:     '#',
    featured: false,
  },
  {
    title: 'Lorem CLI Tool', // TODO: replace with real project
    description:
      'A command-line utility that automates repetitive developer workflows. ' +
      'Configurable via a simple JSON file and usable as a global npm package.',
    tags:     ['TypeScript', 'Node.js', 'CLI'],
    github:   '#',
    live:     null,
    featured: false,
  },
];
