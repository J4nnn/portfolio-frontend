export const SITE_CONFIG = {
  siteName: 'Janer Vega',
  authorName: 'Janer Vega',
  defaultDescription:
    'Janer Vega (J4nn) — Computer Science student at the Universidad Industrial de Santander in Bucaramanga. Currently designing the Drive module for COMA with the CALUMET research group.',
  githubUsername: 'J4nnn',
  codewarsUsername: 'J4nn',
  siteUrl: 'https://www.j4nn.dev',
  /**
   * Root URL for the blog subdomain. Note that vercel.json and CLAUDE.md
   * encode the same host and must be changed together.
   */
  blogUrl: 'https://blog.j4nn.dev',
  email: 'j4nn.dev@gmail.com',
  githubUrl: 'https://github.com/J4nnn',
  linkedinUrl: 'https://www.linkedin.com/in/j4nn/',
  /** Primary site language (BCP 47), used as the RSS channel `<language>`. */
  defaultLanguage: 'en',
  feedTitle: 'J4nn — Blog',
  feedDescription: 'Notes on frontend, Linux, and what I am learning while building.',
  /**
   * Branded social-share banner used as the site default and as a blog
   * post's og:image when it has no `coverImage` of its own — see
   * scripts/generate-og.ts. src/index.html hardcodes this same path for the
   * prerendered shell's tags (per the SEO invariant in CLAUDE.md); keep both
   * in sync if it ever changes.
   */
  defaultOgImage: '/og-default.png',
  defaultOgImageWidth: 1200,
  defaultOgImageHeight: 630,
} as const;

/** Id shared by app.ts and BlogPost so the article JSON-LD script can be found and removed. */
export const ARTICLE_JSONLD_ID = 'article-jsonld';

/**
 * Curated fallback shown by GithubService when the GitHub API is rate-limited or
 * unreachable (anonymous requests are capped at 60/hour per IP — easily exhausted on a
 * shared campus or office wifi). These are real, non-fork repositories — verified against
 * `https://api.github.com/users/${SITE_CONFIG.githubUsername}/repos?sort=updated` — kept
 * roughly in sync by hand rather than invented. Update manually if it goes stale.
 */
export const FALLBACK_REPOS: Array<{
  title: string;
  description: string;
  tags: string[];
  url: string;
  stars: number;
}> = [
  {
    title: 'watchListTracker',
    description: 'A simple anime/manga progress tracker to practice',
    tags: ['HTML', 'angular', 'angular-material', 'anime', 'material-design'],
    url: `${SITE_CONFIG.githubUrl}/watchListTracker`,
    stars: 0,
  },
  {
    title: 'CoffeeMasters',
    description: 'My first Android App,',
    tags: ['Kotlin'],
    url: `${SITE_CONFIG.githubUrl}/CoffeeMasters`,
    stars: 1,
  },
  {
    title: 'Proyecto Automatas',
    description: 'Un identificador de Spam en correos electrónicos usando autómatas finitos',
    tags: ['Jupyter Notebook'],
    url: `${SITE_CONFIG.githubUrl}/Proyecto-Automatas`,
    stars: 1,
  },
  {
    title: 'parallel_programming',
    description: "In this repo I'll be tracking what I do in my parallel programming course.",
    tags: ['C++'],
    url: `${SITE_CONFIG.githubUrl}/parallel_programming`,
    stars: 0,
  },
  {
    title: 'Dotfiles',
    description: 'My dotfiles',
    tags: ['Python'],
    url: `${SITE_CONFIG.githubUrl}/Dotfiles`,
    stars: 0,
  },
];

/**
 * Curated fallback shown by CodewarsService under the same rate-limit/network conditions
 * as {@link FALLBACK_REPOS}. Verified against
 * `https://www.codewars.com/api/v1/users/${SITE_CONFIG.codewarsUsername}`; update manually
 * if it goes stale.
 */
export const FALLBACK_CODEWARS_STATS = {
  username: SITE_CONFIG.codewarsUsername,
  honor: 14,
  rank: '8 kyu',
  rankColorName: 'white',
  completed: 3,
  attempted: 3,
  languages: ['typescript'],
  profileUrl: `https://www.codewars.com/users/${SITE_CONFIG.codewarsUsername}`,
};

/**
 * Strips the hash/query and any trailing slashes from `path` and returns an absolute,
 * canonical URL under `SITE_CONFIG.siteUrl`. The root path always canonicalizes to '/'.
 */
export function toCanonicalUrl(path: string): string {
  const cleanPath = path.split('#')[0].split('?')[0].replace(/\/+$/, '');
  return `${SITE_CONFIG.siteUrl}${cleanPath || '/'}`;
}

export const BLOG_HOST = 'blog.j4nn.dev';

/**
 * Returns true for exactly 'blog.j4nn.dev' and 'blog.localhost' (case-insensitive),
 * enabling local development at http://blog.localhost:4200/.
 * Returns false for empty or undefined input.
 */
export function isBlogHost(hostname?: string | null): boolean {
  if (!hostname) {
    return false;
  }
  const host = hostname.trim().toLowerCase();
  return host === BLOG_HOST || host === 'blog.localhost';
}

/**
 * Returns an absolute URL on the blog host. Strips leading/trailing slashes
 * and any hash/query from `slug` the same way `toCanonicalUrl` does.
 * An empty or omitted slug returns 'https://blog.j4nn.dev/'.
 */
export function toBlogUrl(slug?: string): string {
  const cleanSlug = (slug ?? '')
    .split('#')[0]
    .split('?')[0]
    .replace(/^\/+|\/+$/g, '');
  return cleanSlug ? `${SITE_CONFIG.blogUrl}/${cleanSlug}` : `${SITE_CONFIG.blogUrl}/`;
}
