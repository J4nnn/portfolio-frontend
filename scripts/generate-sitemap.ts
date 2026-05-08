import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

interface BlogPostMeta {
  slug: string;
  publishedAt: string;
}

const ROOT = join(import.meta.dir, '..');
const indexPath = join(ROOT, 'public/blog/index.json');
const sitemapPath = join(ROOT, 'public/sitemap.xml');

const BASE_URL = 'https://www.j4nn.dev';
const today = new Date().toISOString().split('T')[0];

const posts: BlogPostMeta[] = JSON.parse(readFileSync(indexPath, 'utf-8'));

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

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...postUrls].join('\n')}
</urlset>
`;

writeFileSync(sitemapPath, xml);
console.log(`Sitemap generated: ${sitemapPath} (${posts.length} posts)`);
