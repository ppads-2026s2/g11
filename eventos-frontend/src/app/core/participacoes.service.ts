import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Participacao } from './models';

/** Participações sem inscrição: presencial (registrada pelo organizador) e EaD pela TV Mackenzie. */
@Injectable({ providedIn: 'root' })
export class ParticipacoesService {
  private readonly http = inject(HttpClient);

  /** Organizador: registra quem compareceu no dia sem inscrição. */
  registrarPresencial(sessaoId: number, dados: { nome: string; email: string; documento: string }) {
    return this.http.post<Participacao>(`${API_URL}/sessoes/${sessaoId}/participacoes`, dados);
  }
  /** Aluno EaD: valida a participação com o código exibido na transmissão. */
  validarEad(sessaoId: number, codigo: string) {
    return this.http.post<Participacao>(`${API_URL}/sessoes/${sessaoId}/participacoes/ead`, { codigo });
  }
  doEvento(eventoId: number) {
    return this.http.get<Participacao[]>(`${API_URL}/eventos/${eventoId}/participacoes`);
  }
  minhas() {
    return this.http.get<Participacao[]>(`${API_URL}/participacoes/minhas`);
  }
  remover(id: number) {
    return this.http.delete<void>(`${API_URL}/participacoes/${id}`);
  }
}
