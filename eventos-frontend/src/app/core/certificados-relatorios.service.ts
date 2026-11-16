import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';

export interface ParticipanteEvento {
  id: number; nome: string; email: string; tipo: 'PALESTRANTE' | 'VOLUNTARIO'; funcao: string | null;
}
export interface RelatorioEvento {
  eventoId: number; eventoTitulo: string; totalInscricoes: number; confirmadas: number;
  emEspera: number; canceladas: number; presentes: number; ausentes: number;
  percentualPresenca: number;
  sessoes: { sessaoId: number; sessaoTitulo: string; inscricoes: number; confirmadas: number; presentes: number; ausentes: number }[];
  participantes: ParticipanteEvento[];
}
@Injectable({ providedIn: 'root' })
export class CertificadosRelatoriosService {
  private readonly http = inject(HttpClient);
  relatorio(eventoId: number) { return this.http.get<RelatorioEvento>(`${API_URL}/eventos/${eventoId}/relatorios`); }
  participantes(eventoId: number) { return this.http.get<ParticipanteEvento[]>(`${API_URL}/eventos/${eventoId}/participantes`); }
  cadastrar(eventoId: number, dados: { nome: string; email: string; tipo: string; funcao: string }) {
    return this.http.post<ParticipanteEvento>(`${API_URL}/eventos/${eventoId}/participantes`, dados);
  }
  certificadoAluno(eventoId: number, inscricaoId: number) {
    return this.http.get(`${API_URL}/eventos/${eventoId}/certificados/inscricoes/${inscricaoId}`, { responseType: 'blob' });
  }
  certificadoParticipante(eventoId: number, participanteId: number) {
    return this.http.get(`${API_URL}/eventos/${eventoId}/certificados/participantes/${participanteId}`, { responseType: 'blob' });
  }
}
