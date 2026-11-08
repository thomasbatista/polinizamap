import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';
import { adminGuard, researcherGuard } from './core/guards/role.guard';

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
  path: 'admin/especies',
  canActivate: [authGuard, adminGuard],
  loadComponent: () => import('./features/admin/especies-admin/especies-admin').then(m => m.EspeciesAdmin)
  },
  {
  path: 'admin/regioes',
  canActivate: [authGuard, adminGuard],
  loadComponent: () => import('./features/admin/regioes-admin/regioes-admin').then(m => m.RegioesAdmin)
  },
  {
  path: '**',
  loadComponent: () => import('./features/not-found/not-found').then(m => m.NotFound)
  }
];