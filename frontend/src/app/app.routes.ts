import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';
import { researcherGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/mapa',
    pathMatch: 'full'
  },
  {
    path: 'login',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register)
  },
  {
    path: 'mapa',
    canActivate: [authGuard],
    loadComponent: () => import('./features/map/mapa/mapa').then(m => m.Mapa)
  },
  {
  path: 'avistamentos/novo',
  canActivate: [authGuard],
  loadComponent: () => import('./features/avistamentos/novo-avistamento/novo-avistamento').then(m => m.NovoAvistamento)
  },
  {
  path: 'avistamentos/:id/editar',
  canActivate: [authGuard],
  loadComponent: () => import('./features/avistamentos/novo-avistamento/novo-avistamento').then(m => m.NovoAvistamento)
  },
  {
  path: 'validacao',
  canActivate: [authGuard, researcherGuard],
  loadComponent: () => import('./features/avistamentos/validacao/validacao').then(m => m.Validacao)
  },
  {
  path: '**',
  loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFound)
  }
];