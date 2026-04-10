// ─── Projects Data ───────────────────────────────────────────────────────────
// Edit this file to add, remove, or update your projects.

export interface Project {
  title:       string;
  description: string;
  tags:        string[];
  github:      string;      // repo URL — replace '#' with the real link
  live:        string | null;
  featured:    boolean;
  // CSS gradient used as the project image placeholder.
  // Replace imageSrc with a real image path once available.
  imageSrc:    string | null;
  imageGradient: string;
}

export const PROJECTS: Project[] = [
  {
    title: 'Portfolio Frontend',
    description:
      'The very site you\'re looking at. Built with Angular 21 featuring the ' +
      '"Kinetic Obsidian" design system, scroll-reveal animations, SSR ' +
      'prerendering, and a modular feature-based architecture.',
    tags:          ['Angular 21', 'TypeScript', 'SCSS', 'SSR', 'Vercel'],
    github:        '#',
    live:          '#',
    featured:      true,
    imageSrc:      null,
    imageGradient: 'linear-gradient(135deg, rgba(184,159,255,0.15) 0%, rgba(26,26,26,0) 60%)',
  },
  {
    title: 'Neural-Vis Pro',
    description:
      'A high-performance visualization dashboard for monitoring large language ' +
      'model inference patterns in real-time using WebGPU.',
    tags:          ['Angular 17', 'WebGPU', 'Research', 'TypeScript'],
    github:        '#',
    live:          null,
    featured:      false,
    imageSrc:      null,
    imageGradient: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(14,14,14,0) 70%)',
  },
  {
    title: 'Synkron Kernel',
    description:
      'Modified Linux kernel modules for ultra-low latency audio processing ' +
      'and scientific measurement synchronization.',
    tags:          ['Python', 'Linux API', 'C++'],
    github:        '#',
    live:          null,
    featured:      false,
    imageSrc:      null,
    imageGradient: 'linear-gradient(135deg, rgba(52,211,153,0.08) 0%, rgba(14,14,14,0) 70%)',
  },
  {
    title: 'Lorem Dashboard',
    description:
      'A data visualization dashboard that aggregates metrics from multiple ' +
      'sources and presents them in interactive charts, built for speed and ' +
      'accessibility.',
    tags:          ['Angular', 'RxJS', 'D3.js', 'TypeScript'],
    github:        '#',
    live:          '#',
    featured:      false,
    imageSrc:      null,
    imageGradient: 'linear-gradient(135deg, rgba(251,146,60,0.08) 0%, rgba(14,14,14,0) 70%)',
  },
];
