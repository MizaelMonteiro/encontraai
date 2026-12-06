import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface DenunciaAdmin {
  id: number;
  usuario_id: number;
  publicacao_id: number;
  motivo: string;
  descricao: string;
  status: 'pendente' | 'analisada' | 'resolvida';
  criada_em: string;

  // Informações adicionais retornadas pelo backend
  [chave: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  constructor(private http: HttpClient) {}

  private obterHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  listarDenuncias(): Observable<DenunciaAdmin[]> {
    return this.http.get<DenunciaAdmin[]>(
      `${API_URL}/admin/denuncias`,
      { headers: this.obterHeaders() }
    );
  }

  atualizarStatus(
    id: number,
    status: 'pendente' | 'analisada' | 'resolvida'
  ): Observable<any> {

    return this.http.patch(
      `${API_URL}/admin/denuncias/${id}/status`,
      { status },
      { headers: this.obterHeaders() }
    );
  }

  removerPublicacao(id: number): Observable<any> {
    return this.http.patch(
      `${API_URL}/admin/publicacoes/${id}/remover`,
      {},
      { headers: this.obterHeaders() }
    );
  }
}