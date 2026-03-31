import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    // loadComponent lazily imports Home only when the route is first visited.
    // This is the Angular best practice for feature components — the bundle
    // for Home (and everything it imports) is split into a separate chunk and
    // only downloaded when needed.
    loadComponent: () => import('./features/home/home').then(m => m.Home),
  },
];
