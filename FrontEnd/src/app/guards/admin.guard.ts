import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const usuario = authService.obterUsuario();

  if (!authService.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  if (usuario?.tipo !== 'administrador') {
    return router.createUrlTree(['/inicio']);
  }

  return true;
};