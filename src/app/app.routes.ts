import { Routes } from '@angular/router';

const home = () => import('./features/home/home').then((m) => m.Home);

export const routes: Routes = [
  { path: '', loadComponent: home },
  { path: 'es', loadComponent: home },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
