import { Routes } from '@angular/router';
import { adminGuard, authGuard, visitanteGuard } from './core/guards';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'registrar',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./pages/auth/registrar.component').then(m => m.RegistrarComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'eventos' },
      {
        path: 'eventos',
        loadComponent: () => import('./pages/eventos/eventos-lista.component').then(m => m.EventosListaComponent),
      },
      {
        path: 'eventos/:id',
        loadComponent: () => import('./pages/eventos/evento-detalhe.component').then(m => m.EventoDetalheComponent),
      },
      {
        path: 'sessoes',
        loadComponent: () => import('./pages/sessoes/sessoes-catalogo.component').then(m => m.SessoesCatalogoComponent),
      },
      {
        path: 'minhas-inscricoes',
        loadComponent: () => import('./pages/inscricoes/minhas-inscricoes.component').then(m => m.MinhasInscricoesComponent),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        canActivateChild: [adminGuard],
        children: [
          { path: '', pathMatch: 'full', redirectTo: 'painel' },
          {
            path: 'painel',
            loadComponent: () => import('./pages/admin/painel.component').then(m => m.PainelComponent),
          },
          {
            path: 'eventos',
            loadComponent: () => import('./pages/admin/eventos-admin.component').then(m => m.EventosAdminComponent),
          },
          {
            path: 'eventos/novo',
            loadComponent: () => import('./pages/admin/evento-form.component').then(m => m.EventoFormComponent),
          },
          {
            path: 'eventos/:id/editar',
            loadComponent: () => import('./pages/admin/evento-form.component').then(m => m.EventoFormComponent),
          },
          {
            path: 'sessoes',
            loadComponent: () => import('./pages/admin/sessoes-admin.component').then(m => m.SessoesAdminComponent),
          },
          {
            path: 'sessoes/novo',
            loadComponent: () => import('./pages/admin/sessao-form.component').then(m => m.SessaoFormComponent),
          },
          {
            path: 'sessoes/:id/editar',
            loadComponent: () => import('./pages/admin/sessao-form.component').then(m => m.SessaoFormComponent),
          },
          {
            path: 'inscricoes',
            loadComponent: () => import('./pages/admin/inscricoes-admin.component').then(m => m.InscricoesAdminComponent),
          },
          {
            path: 'materiais',
            loadComponent: () => import('./pages/admin/materiais-admin.component').then(m => m.MateriaisAdminComponent),
          },
          {
            path: 'relatorios',
            loadComponent: () => import('./pages/admin/relatorios-admin.component').then(m => m.RelatoriosAdminComponent),
          },
          {
            path: 'espacos',
            loadComponent: () => import('./pages/admin/espacos-admin.component').then(m => m.EspacosAdminComponent),
          },
          {
            path: 'disponibilidade',
            loadComponent: () => import('./pages/admin/disponibilidade.component').then(m => m.DisponibilidadeComponent),
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
