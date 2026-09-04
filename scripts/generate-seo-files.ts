import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join } from 'path';
import { SITE_CONFIG, toBlogUrl, toCanonicalUrl } from '../src/app/core/config';

interface BlogPostMeta {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  tags: string[];
  lang: string;
  coverImage?: string;
  translationSlug?: string;
}

const ROOT = join(import.meta.dir, '..');
const blogDir = join(ROOT, 'public/blog');
const indexPath = join(blogDir, 'index.json');
const mainSitemapPath = join(ROOT, 'public/sitemap.xml');
const blogSitemapPath = join(blogDir, 'sitemap.xml');
const blogFeedPath = join(blogDir, 'feed.xml');
const blogRobotsPath = join(blogDir, 'robots.txt');
const staleFeedPath = join(ROOT, 'public/feed.xml');

if (!existsSync(blogDir)) {
  mkdirSync(blogDir, { recursive: true });
}

const today = new Date().toISOString().split('T')[0];

const posts: BlogPostMeta[] = JSON.parse(readFileSync(indexPath, 'utf-8'));
const postBySlug = new Map(posts.map((p) => [p.slug, p]));
const sorted = [...posts].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
);

// --- Main site sitemap.xml ---

const mainStaticUrls = [
  `  <url>
    <loc>${toCanonicalUrl('/')}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
];

const mainSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${mainStaticUrls.join('\n')}
</urlset>
`;

writeFileSync(mainSitemapPath, mainSitemap);
console.log(`Main sitemap generated: ${mainSitemapPath}`);

// --- Blog sitemap.xml ---

const blogStaticUrls = [
  `  <url>
    <loc>${toBlogUrl()}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
];

// hreflang alternates for a translated post: the post itself, its translation (if the
// slug it points at actually exists in index.json), and an x-default pointing at the
// post's own language. Posts without a (resolvable) translationSlug get no block at all.
const hreflangLinks = (p: BlogPostMeta): string => {
  const translation = p.translationSlug ? postBySlug.get(p.translationSlug) : undefined;
  if (!translation) return '';
  const self = { lang: p.lang, slug: p.slug };
  const other = { lang: translation.lang, slug: translation.slug };
  return [self, other]
    .map(
      (v) =>
        `    <xhtml:link rel="alternate" hreflang="${v.lang}" href="${toBlogUrl(v.slug)}" />`,
    )
    .concat(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${toBlogUrl(self.slug)}" />`,
    )
    .join('\n');
};

const blogPostUrls = posts.map((p) => {
  const links = hreflangLinks(p);
  return `  <url>
    <loc>${toBlogUrl(p.slug)}</loc>
    <lastmod>${p.publishedAt}</lastmod>
    <priority>0.6</priority>${links ? `\n${links}` : ''}
  </url>`;
});

const blogSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...blogStaticUrls, ...blogPostUrls].join('\n')}
</urlset>
`;

writeFileSync(blogSitemapPath, blogSitemap);
console.log(`Blog sitemap generated: ${blogSitemapPath} (${posts.length} posts)`);

// --- Blog feed.xml (RSS 2.0) ---

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const items = sorted.map((p) => {
  const url = toBlogUrl(p.slug);
  const categories = p.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n');
  return `    <item xml:lang="${p.lang}">
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(p.summary)}</description>
      <dc:creator>${escapeXml(SITE_CONFIG.authorName)}</dc:creator>
${categories}
    </item>`;
});

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(SITE_CONFIG.feedTitle)}</title>
    <link>${toBlogUrl()}</link>
    <description>${escapeXml(SITE_CONFIG.feedDescription)}</description>
    <language>${SITE_CONFIG.defaultLanguage}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${toBlogUrl('feed.xml')}" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;

writeFileSync(blogFeedPath, feed);
console.log(`Blog RSS feed generated: ${blogFeedPath} (${sorted.length} posts)`);

// --- Blog robots.txt ---

const blogRobots = `User-agent: *
Allow: /

Sitemap: ${toBlogUrl('sitemap.xml')}
`;

writeFileSync(blogRobotsPath, blogRobots);
console.log(`Blog robots.txt generated: ${blogRobotsPath}`);

// Delete now-stale public/feed.xml (covered by 301 redirect in vercel.json)
if (existsSync(staleFeedPath)) {
  rmSync(staleFeedPath);
  console.log(`Removed stale feed: ${staleFeedPath}`);
}
