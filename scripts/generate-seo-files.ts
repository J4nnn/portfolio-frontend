import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { SITE_CONFIG } from '../src/app/core/config';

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
const indexPath = join(ROOT, 'public/blog/index.json');
const sitemapPath = join(ROOT, 'public/sitemap.xml');
const feedPath = join(ROOT, 'public/feed.xml');

const BASE_URL = SITE_CONFIG.siteUrl;
const today = new Date().toISOString().split('T')[0];

const posts: BlogPostMeta[] = JSON.parse(readFileSync(indexPath, 'utf-8'));
const postBySlug = new Map(posts.map((p) => [p.slug, p]));
const sorted = [...posts].sort(
  (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
);

// --- sitemap.xml ---

const staticUrls = [
  `  <url>
    <loc>${BASE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
  `  <url>
    <loc>${BASE_URL}/blog</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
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
        `    <xhtml:link rel="alternate" hreflang="${v.lang}" href="${BASE_URL}/blog/${v.slug}" />`,
    )
    .concat(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/blog/${self.slug}" />`,
    )
    .join('\n');
};

const postUrls = posts.map((p) => {
  const links = hreflangLinks(p);
  return `  <url>
    <loc>${BASE_URL}/blog/${p.slug}</loc>
    <lastmod>${p.publishedAt}</lastmod>
    <priority>0.6</priority>${links ? `\n${links}` : ''}
  </url>`;
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...staticUrls, ...postUrls].join('\n')}
</urlset>
`;

writeFileSync(sitemapPath, sitemap);
console.log(`Sitemap generated: ${sitemapPath} (${posts.length} posts)`);

// --- feed.xml (RSS 2.0) ---

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const items = sorted.map((p) => {
  const url = `${BASE_URL}/blog/${p.slug}`;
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
    <link>${BASE_URL}/blog</link>
    <description>${escapeXml(SITE_CONFIG.feedDescription)}</description>
    <language>${SITE_CONFIG.defaultLanguage}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;

writeFileSync(feedPath, feed);
console.log(`RSS feed generated: ${feedPath} (${sorted.length} posts)`);
