import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/** Anexa o JWT nas chamadas à API e encerra a sessão quando o backend a recusa. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const chamadaDeAuth = req.url.includes('/api/auth/');
  const token = auth.token();
  const requisicao = token && !chamadaDeAuth
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(requisicao).pipe(
    catchError((err: HttpErrorResponse) => {
      // O Spring devolve 403 (e não 401) para token ausente/inválido/expirado.
      const sessaoRecusada = err.status === 401 || (err.status === 403 && !auth.sessaoValida());
      if (!chamadaDeAuth && sessaoRecusada) {
        auth.logout();
        router.navigate(['/login'], { queryParams: { sessaoExpirada: 1 } });
      }
      return throwError(() => err);
    }),
  );
};
