import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Inscricao } from './models';

@Injectable({ providedIn: 'root' })
export class InscricoesService {
  private readonly http = inject(HttpClient);

  /** Confirma a vaga ou, se a sessão estiver lotada, coloca o usuário na fila de espera. */
  inscrever(sessaoId: number) {
    return this.http.post<Inscricao>(`${API_URL}/sessoes/${sessaoId}/inscricoes`, {});
  }
  cancelar(id: number) {
    return this.http.post<Inscricao>(`${API_URL}/inscricoes/${id}/cancelar`, {});
  }
  minhas() {
    return this.http.get<Inscricao[]>(`${API_URL}/inscricoes/minhas`);
  }

  /* Organizador */
  daSessao(sessaoId: number) {
    return this.http.get<Inscricao[]>(`${API_URL}/sessoes/${sessaoId}/inscricoes`);
  }
  doEvento(eventoId: number) {
    return this.http.get<Inscricao[]>(`${API_URL}/eventos/${eventoId}/inscricoes`);
  }

  certificadoAluno(eventoId: number, inscricaoId: number) {
    return this.http.get(`${API_URL}/eventos/${eventoId}/certificados/inscricoes/${inscricaoId}`, { responseType: 'blob' });
  }

  /** Registra o check-in de uma inscrição confirmada (ação exclusiva de ADMIN). */
  registrarPresenca(id: number) {
    return this.http.post<Inscricao>(`${API_URL}/inscricoes/${id}/presenca`, {});
  }

  /** Desfaz um check-in registrado por engano (ADMIN). */
  desfazerPresenca(id: number) {
    return this.http.delete<Inscricao>(`${API_URL}/inscricoes/${id}/presenca`);
  }
}
