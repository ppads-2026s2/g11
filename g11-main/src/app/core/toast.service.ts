import { Injectable, signal } from '@angular/core';

export interface Aviso {
  texto: string;
  tipo: 'ok' | 'erro';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly aviso = signal<Aviso | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  sucesso(texto: string): void {
    this.mostrar({ texto, tipo: 'ok' });
  }

  erro(texto: string): void {
    this.mostrar({ texto, tipo: 'erro' });
  }

  fechar(): void {
    clearTimeout(this.temporizador);
    this.aviso.set(null);
  }

  private mostrar(aviso: Aviso): void {
    clearTimeout(this.temporizador);
    this.aviso.set(aviso);
    this.temporizador = setTimeout(() => this.aviso.set(null), 4500);
  }
}
