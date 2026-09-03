export const SITE_CONFIG = {
  siteName: 'Janer Vega',
  authorName: 'Janer Vega',
  defaultDescription:
    'Janer Vega (J4nn) — Computer Science student at the Universidad Industrial de Santander in Bucaramanga. Currently designing the Drive module for COMA with the CALUMET research group.',
  githubUsername: 'J4nnn',
  codewarsUsername: 'J4nn',
  siteUrl: 'https://www.j4nn.dev',
  email: 'j4nn.dev@gmail.com',
  githubUrl: 'https://github.com/J4nnn',
  linkedinUrl: 'https://www.linkedin.com/in/j4nn/',
  /** Primary site language (BCP 47), used as the RSS channel `<language>`. */
  defaultLanguage: 'en',
  feedTitle: 'J4nn — Blog',
  feedDescription: 'Notes on frontend, Linux, and what I am learning while building.',
} as const;

/** Id shared by app.ts and BlogPost so the article JSON-LD script can be found and removed. */
export const ARTICLE_JSONLD_ID = 'article-jsonld';

/**
 * Strips the hash/query and any trailing slashes from `path` and returns an absolute,
 * canonical URL under `SITE_CONFIG.siteUrl`. The root path always canonicalizes to '/'.
 */
export function toCanonicalUrl(path: string): string {
  const cleanPath = path.split('#')[0].split('?')[0].replace(/\/+$/, '');
  return `${SITE_CONFIG.siteUrl}${cleanPath || '/'}`;
}
