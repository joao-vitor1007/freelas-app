import { Routes } from '@angular/router';
import { perfilGuard } from './auth/perfil.guard';
import { Cadastro } from './cadastro/cadastro';
import { Login } from './login/login';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'cadastro',
    component: Cadastro,
  },
  {
    path: 'restaurante',
    canActivate: [perfilGuard('RESTAURANTE')],
    loadComponent: () => import('./shell/shell').then((modulo) => modulo.Shell),
    children: [
      { path: '', redirectTo: 'criar-freela', pathMatch: 'full' },
      {
        path: 'criar-freela',
        loadComponent: () =>
          import('./criar-freela/criar-freela').then((modulo) => modulo.CriarFreela),
      },
      {
        path: 'freelas-publicados',
        loadComponent: () =>
          import('./freelas-publicados/freelas-publicados').then(
            (modulo) => modulo.FreelasPublicados,
          ),
      },
    ],
  },
  {
    path: 'freelancer',
    canActivate: [perfilGuard('FREELANCER')],
    loadComponent: () => import('./shell/shell').then((modulo) => modulo.Shell),
    children: [
      { path: '', redirectTo: 'freelas', pathMatch: 'full' },
      {
        path: 'freelas',
        loadComponent: () => import('./freelas/freelas').then((modulo) => modulo.Freelas),
      },
    ],
  },
];
