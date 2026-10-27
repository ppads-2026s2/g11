import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Espaco, EspacoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class EspacosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/espacos`;

  listar() {
    return this.http.get<Espaco[]>(this.url);
  }
  buscar(id: number) {
    return this.http.get<Espaco>(`${this.url}/${id}`);
  }
  criar(dados: EspacoRequest) {
    return this.http.post<Espaco>(this.url, dados);
  }
  atualizar(id: number, dados: EspacoRequest) {
    return this.http.put<Espaco>(`${this.url}/${id}`, dados);
  }
  /** DELETE no backend faz desativação lógica (o histórico é preservado). */
  desativar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
