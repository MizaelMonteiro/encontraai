import { Routes } from '@angular/router';

import { Cadastro } from './pages/cadastro/cadastro';
import { Login } from './pages/login/login';
import { Inicio } from './pages/inicio/inicio';
import { DetalhesPublicacao } from './pages/detalhes-publicacao/detalhes-publicacao';
import { NovaPublicacao } from './pages/nova-publicacao/nova-publicacao';
import { MinhasPublicacoes } from './pages/minhas-publicacoes/minhas-publicacoes';
import { EditarPublicacao } from './pages/editar-publicacao/editar-publicacao';
import { DenunciarPublicacao } from './pages/denunciar-publicacao/denunciar-publicacao';
import { MinhasDenuncias } from './pages/minhas-denuncias/minhas-denuncias';
import { Admin } from './pages/admin/admin';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {path: 'cadastro',component: Cadastro},
  {path: 'login',component: Login},
  {path: 'inicio',component: Inicio},
  {path: 'publicacao/:id',component: DetalhesPublicacao},

  { path: 'nova-publicacao', component: NovaPublicacao,canActivate: [authGuard] },
  { path: 'minhas-publicacoes', component: MinhasPublicacoes,canActivate: [authGuard] },
  { path: 'editar-publicacao/:id', component: EditarPublicacao,canActivate: [authGuard] },
  { path: 'denunciar-publicacao/:id', component: DenunciarPublicacao,canActivate: [authGuard] },
  { path: 'minhas-denuncias', component: MinhasDenuncias,canActivate: [authGuard] },
  { path: 'admin', component: Admin,canActivate: [adminGuard] },

  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'inicio' }
  
];