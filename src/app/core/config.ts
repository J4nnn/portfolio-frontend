import type { AppLang } from './translations';

/**
 * Single source of truth for identity, URLs and contact details.
 * src/index.html hardcodes some of these for the prerendered shell (SEO tags,
 * JSON-LD) — change both together.
 */
export const SITE_CONFIG = {
  authorName: 'Janer Vega',
  /** The site's own name, shown in the header next to the favicon's mark. */
  brand: 'j4nn.dev',
  siteUrl: 'https://www.j4nn.dev',
  sudokuUrl: 'https://sudoku.j4nn.dev',
  email: 'j4nn.dev@gmail.com',
  githubUrl: 'https://github.com/J4nnn',
  portfolioRepoUrl: 'https://github.com/J4nnn/portfolio-frontend',
  sudokuRepoUrl: 'https://github.com/J4nnn/sudoku',
  linkedinUrl: 'https://www.linkedin.com/in/j4nn/',
  defaultOgImage: '/og-default.png',
  ogImages: {
    en: '/og-default.png',
    es: '/og-es.png',
  } as Record<AppLang, string>,
  cvPaths: {
    en: '/cv-en.pdf',
    es: '/cv-es.pdf',
  } as Record<AppLang, string>,
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
} as const;

/** Language-matched Open Graph image path under `public/`. */
export function ogImageFor(lang: AppLang): string {
  return SITE_CONFIG.ogImages[lang];
}

/** Language-matched downloadable CV PDF path under `public/`. */
export function cvPathFor(lang: AppLang): string {
  return SITE_CONFIG.cvPaths[lang];
}

/**
 * Strips the hash/query and any trailing slashes from `path` and returns an absolute,
 * canonical URL under `SITE_CONFIG.siteUrl`. The root path always canonicalizes to '/'.
 */
export function toCanonicalUrl(path: string): string {
  const cleanPath = path.split('#')[0].split('?')[0].replace(/\/+$/, '');
  return `${SITE_CONFIG.siteUrl}${cleanPath || '/'}`;
}
