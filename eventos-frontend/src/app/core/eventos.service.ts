import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Evento, EventoRequest } from './models';

@Injectable({ providedIn: 'root' })
export class EventosService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/eventos`;

  listar() {
    return this.http.get<Evento[]>(this.url);
  }
  buscar(id: number) {
    return this.http.get<Evento>(`${this.url}/${id}`);
  }
  criar(dados: EventoRequest) {
    return this.http.post<Evento>(this.url, dados);
  }
  atualizar(id: number, dados: EventoRequest) {
    return this.http.put<Evento>(`${this.url}/${id}`, dados);
  }
  excluir(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
