import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';
import { Perfil } from './auth.types';

// Só esconde a tela: a API confere o perfil de novo em cada rota.
export function perfilGuard(perfil: Perfil): CanActivateFn {
  return () => {
    const authService = inject(AuthService);

    if (authService.consultarPerfil() === perfil) {
      return true;
    }

    return inject(Router).createUrlTree(['/login']);
  };
}
