import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Sessao, SessaoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class SessoesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/sessoes`;

  listar(eventoId?: number) {
    return this.http.get<Sessao[]>(this.url, eventoId ? { params: { eventoId } } : {});
  }
  buscar(id: number) {
    return this.http.get<Sessao>(`${this.url}/${id}`);
  }
  criar(dados: SessaoRequest) {
    return this.http.post<Sessao>(this.url, dados);
  }
  atualizar(id: number, dados: SessaoRequest) {
    return this.http.put<Sessao>(`${this.url}/${id}`, dados);
  }
  /** Organizador: código EaD exibido durante a transmissão. */
  codigoEad(id: number) {
    return this.http.get<{ codigo: string | null }>(`${this.url}/${id}/codigo-ead`);
  }
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
