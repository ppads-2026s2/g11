import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Inscricao } from './models';
@Injectable({ providedIn: 'root' })
export class InscricoesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/inscricoes`;
  minhas() { return this.http.get<Inscricao[]>(`${this.url}/minhas`); }
  inscrever(sessaoId: number) { return this.http.post<Inscricao>(`${this.url}/sessoes/${sessaoId}`, {}); }
  cancelar(id: number) { return this.http.delete<Inscricao>(`${this.url}/${id}`); }
  listarDaSessao(sessaoId: number) { return this.http.get<Inscricao[]>(`${this.url}/sessoes/${sessaoId}`); }
  listarDoEvento(eventoId: number) { return this.http.get<Inscricao[]>(`${this.url}/eventos/${eventoId}`); }
}
