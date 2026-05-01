import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'play' },
  {
    path: 'play',
    loadComponent: () => import('./play/play.placeholder').then((m) => m.PlayPlaceholder),
  },
];
