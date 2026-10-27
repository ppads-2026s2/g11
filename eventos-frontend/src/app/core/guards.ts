import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Exige usuário autenticado (token presente e não expirado). */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.sessaoValida()) return true;
  auth.logout();
  return router.createUrlTree(['/login'], { queryParams: { retorno: state.url } });
};

/** Restringe as telas de organização ao perfil ADMIN (organizador). */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.ehAdmin() ? true : router.createUrlTree(['/eventos']);
};

/** Telas públicas (login/cadastro): quem já está logado vai para o catálogo. */
export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.sessaoValida() ? router.createUrlTree(['/eventos']) : true;
};
