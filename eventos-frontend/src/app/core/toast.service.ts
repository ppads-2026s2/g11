import { Injectable, signal } from '@angular/core';

export interface Aviso {
  texto: string;
  tipo: 'ok' | 'erro';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  /** Confirmações discretas (canto da tela). */
  readonly aviso = signal<Aviso | null>(null);
  /** Erros abrem um pop-up no centro da tela, que precisa ser fechado pelo usuário. */
  readonly erroAberto = signal<string | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  sucesso(texto: string): void {
    clearTimeout(this.temporizador);
    this.aviso.set({ texto, tipo: 'ok' });
    this.temporizador = setTimeout(() => this.aviso.set(null), 4500);
  }

  /** Abre o pop-up de erro e devolve o próprio texto (para também exibi-lo na página). */
  erro(texto: string): string {
    this.erroAberto.set(texto);
    return texto;
  }

  fechar(): void {
    clearTimeout(this.temporizador);
    this.aviso.set(null);
  }

  fecharErro(): void {
    this.erroAberto.set(null);
  }
}
