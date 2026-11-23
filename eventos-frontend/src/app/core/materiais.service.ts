import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Material, MaterialRequest } from './models';

@Injectable({ providedIn: 'root' })
export class MateriaisService {
  private readonly http = inject(HttpClient);

  /** Participantes recebem só os publicados; o organizador recebe todos. */
  listar(eventoId: number) {
    return this.http.get<Material[]>(`${API_URL}/eventos/${eventoId}/materiais`);
  }

  /** Envia um arquivo (multipart) ou apenas um link em dados.url. */
  criar(eventoId: number, dados: MaterialRequest, arquivo: File | null) {
    const corpo = new FormData();
    corpo.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    if (arquivo) corpo.append('arquivo', arquivo, arquivo.name);
    return this.http.post<Material>(`${API_URL}/eventos/${eventoId}/materiais`, corpo);
  }

  alterarPublicacao(id: number, publicado: boolean) {
    return this.http.post<Material>(`${API_URL}/materiais/${id}/publicacao`, { publicado });
  }

  excluir(id: number) {
    return this.http.delete<void>(`${API_URL}/materiais/${id}`);
  }

  /** URL pública do arquivo (funciona direto em <img>/<a> para materiais publicados). */
  urlArquivo(id: number): string {
    return `${API_URL}/materiais/${id}/arquivo`;
  }

  /** Download autenticado (o organizador precisa dele para materiais ainda não publicados). */
  baixar(id: number) {
    return this.http.get(`${API_URL}/materiais/${id}/arquivo`, { responseType: 'blob' });
  }
}
