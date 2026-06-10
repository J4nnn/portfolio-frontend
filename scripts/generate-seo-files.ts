import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

interface BlogPostMeta {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  lang: string;
}

const ROOT = join(import.meta.dir, '..');
const indexPath = join(ROOT, 'public/blog/index.json');
const sitemapPath = join(ROOT, 'public/sitemap.xml');
const feedPath = join(ROOT, 'public/feed.xml');

const BASE_URL = 'https://www.j4nn.dev';
const today = new Date().toISOString().split('T')[0];

const posts: BlogPostMeta[] = JSON.parse(readFileSync(indexPath, 'utf-8'));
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

const postUrls = posts.map(
  (p) => `  <url>
    <loc>${BASE_URL}/blog/${p.slug}</loc>
    <lastmod>${p.publishedAt}</lastmod>
    <priority>0.6</priority>
  </url>`,
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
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
  return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(p.summary)}</description>
    </item>`;
});

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>J4nn — Blog</title>
    <link>${BASE_URL}/blog</link>
    <description>Notes on frontend, Linux, and what I am learning while building.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${BASE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;

writeFileSync(feedPath, feed);
console.log(`RSS feed generated: ${feedPath} (${sorted.length} posts)`);
