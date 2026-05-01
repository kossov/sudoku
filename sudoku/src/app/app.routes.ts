import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'play' },
  {
    path: 'play',
    title: 'Sudoku — Play',
    loadComponent: () => import('./play/play').then((m) => m.PlayPage),
  },
];
