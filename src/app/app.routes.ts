import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Janer Vega — CS student at UIS',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'blog',
    title: 'Blog | J4nn',
    loadComponent: () => import('./features/blog/blog-list').then((m) => m.BlogList),
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./features/blog/blog-post').then((m) => m.BlogPost),
  },
  {
    path: '**',
    title: '404 | J4nn',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
