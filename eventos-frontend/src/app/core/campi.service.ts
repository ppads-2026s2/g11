import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { Campus, CampusRequest } from './models';

@Injectable({ providedIn: 'root' })
export class CampiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/campi`;

  listar() {
    return this.http.get<Campus[]>(this.url);
  }
  criar(dados: CampusRequest) {
    return this.http.post<Campus>(this.url, dados);
  }
  atualizar(id: number, dados: CampusRequest) {
    return this.http.put<Campus>(`${this.url}/${id}`, dados);
  }
}
