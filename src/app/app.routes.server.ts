import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'blog', renderMode: RenderMode.Prerender },
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      // Runs in Node at build time; the dev server / browser never load this file.
      const { readFile } = await import('node:fs/promises');
      const raw = await readFile('public/blog/index.json', 'utf-8');
      const posts = JSON.parse(raw) as { slug: string }[];
      return posts.map((p) => ({ slug: p.slug }));
    },
  },
  // Unknown URLs fall back to the client-rendered 404 shell (index.csr.html).
  { path: '**', renderMode: RenderMode.Client },
];
