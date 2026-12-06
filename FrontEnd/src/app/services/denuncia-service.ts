import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface Denuncia {
  id: number;
  usuario_id: number;
  publicacao_id: number;
  motivo: string;
  descricao: string;
  status: 'pendente' | 'analisada' | 'resolvida';
  criada_em: string;
  titulo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DenunciaService {

  constructor(private http: HttpClient) {}

  private obterHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  criar(dados: {
    publicacao_id: number;
    motivo: string;
    descricao: string;
  }): Observable<any> {

    return this.http.post(
      `${API_URL}/denuncias`,
      dados,
      { headers: this.obterHeaders() }
    );
  }

  listarMinhas(): Observable<Denuncia[]> {
    return this.http.get<Denuncia[]>(
      `${API_URL}/denuncias/minhas`,
      { headers: this.obterHeaders() }
    );
  }
}