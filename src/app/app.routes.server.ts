import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'es', renderMode: RenderMode.Prerender },
  // Unknown URLs fall back to the client-rendered 404 shell (index.csr.html).
  { path: '**', renderMode: RenderMode.Client },
];
