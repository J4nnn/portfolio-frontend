/**
 * Single source of truth for identity, URLs and contact details.
 * src/index.html hardcodes some of these for the prerendered shell (SEO tags,
 * JSON-LD) — change both together.
 */
export const SITE_CONFIG = {
  siteName: 'Janer Vega',
  authorName: 'Janer Vega',
  handle: 'j4nn',
  host: 'fedora',
  githubUsername: 'J4nnn',
  codewarsUsername: 'J4nn',
  siteUrl: 'https://www.j4nn.dev',
  email: 'j4nn.dev@gmail.com',
  githubUrl: 'https://github.com/J4nnn',
  linkedinUrl: 'https://www.linkedin.com/in/j4nn/',
  defaultOgImage: '/og-default.png',
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
} as const;

/**
 * Strips the hash/query and any trailing slashes from `path` and returns an absolute,
 * canonical URL under `SITE_CONFIG.siteUrl`. The root path always canonicalizes to '/'.
 */
export function toCanonicalUrl(path: string): string {
  const cleanPath = path.split('#')[0].split('?')[0].replace(/\/+$/, '');
  return `${SITE_CONFIG.siteUrl}${cleanPath || '/'}`;
}
