import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_URL } from './config';
import { AuthResponse, LoginRequest, RegisterRequest } from './models';

const CHAVE = 'g11.auth';

/** Lê o campo `exp` do JWT (sem validar a assinatura — isso é papel do backend). */
function tokenExpirado(token: string): boolean {
  try {
    const parte = token.split('.')[1];
    const json = atob(parte.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    return typeof exp === 'number' && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly _usuario = signal<AuthResponse | null>(this.lerArmazenado());
  readonly usuario = this._usuario.asReadonly();
  readonly ehAdmin = computed(() => ['ADMIN', 'ORGANIZADOR'].includes(this._usuario()?.role ?? ''));
  readonly ehAdministrador = computed(() => this._usuario()?.role === 'ADMIN');

  login(dados: LoginRequest) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, dados).pipe(tap(r => this.salvar(r)));
  }

  registrar(dados: RegisterRequest) {
    return this.http.post<AuthResponse>(`${API_URL}/auth/registrar`, dados).pipe(tap(r => this.salvar(r)));
  }

  logout(): void {
    this._usuario.set(null);
    try {
      localStorage.removeItem(CHAVE);
    } catch {
      /* armazenamento indisponível */
    }
  }

  token(): string | null {
    return this._usuario()?.token ?? null;
  }

  sessaoValida(): boolean {
    const token = this.token();
    return !!token && !tokenExpirado(token);
  }

  private salvar(resposta: AuthResponse): void {
    this._usuario.set(resposta);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(resposta));
    } catch {
      /* segue apenas em memória */
    }
  }

  private lerArmazenado(): AuthResponse | null {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (!bruto) return null;
      const usuario = JSON.parse(bruto) as AuthResponse;
      return usuario?.token && !tokenExpirado(usuario.token) ? usuario : null;
    } catch {
      return null;
    }
  }
}
