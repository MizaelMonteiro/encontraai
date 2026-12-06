import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Publicacao } from '../models/publicacao.model';
import { ImagemPublicacao } from '../models/imagem-publicacao.model';
import { AuthService } from './auth-service';

const API_URL = 'http://localhost:3000/api';

export interface FiltrosPublicacao {
  busca?: string;
  categoria_id?: number;
  local?: string;
  data_inicio?: string;
  data_fim?: string;
  tipo?: 'perdido' | 'encontrado';
  status?: string;
}

@Injectable({
  providedIn: 'root',
})
export class PublicacaoService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  listar(filtros?: FiltrosPublicacao): Observable<Publicacao[]> {
    let params = new HttpParams();

    if (filtros) {
      Object.entries(filtros).forEach(([chave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== '') {
          params = params.set(chave, valor.toString());
        }
      });
    }

    return this.http.get<Publicacao[]>(`${API_URL}/publicacoes`, { params });
  }

  buscarPorId(id: number): Observable<Publicacao> {
    return this.http.get<Publicacao>(`${API_URL}/publicacoes/${id}`);
  }

  listarImagens(id: number): Observable<ImagemPublicacao[]> {
    return this.http.get<ImagemPublicacao[]>(`${API_URL}/publicacoes/${id}/imagens`);
  }

  criar(dados: {
    tipo: 'perdido' | 'encontrado';
    titulo: string;
    descricao: string;
    categoria_id: number;
    data_ocorrencia: string;
    local: string;
  }): Observable<any> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.post(`${API_URL}/publicacoes`, dados, { headers });
  }
  enviarImagens(id: number, imagens: File[]): Observable<any> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    const formulario = new FormData();

    imagens.forEach((imagem) => {
      formulario.append('imagens', imagem);
    });

    return this.http.post(`${API_URL}/publicacoes/${id}/imagens`, formulario, { headers });
  }

  listarMinhas(): Observable<Publicacao[]> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get<Publicacao[]>(`${API_URL}/publicacoes/minhas`, { headers });
  }

  editar(
    id: number,
    dados: {
      tipo: 'perdido' | 'encontrado';
      titulo: string;
      descricao: string;
      categoria_id: number;
      data_ocorrencia: string;
      local: string;
    },
  ): Observable<any> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.put(`${API_URL}/publicacoes/${id}`, dados, { headers });
  }

  excluir(id: number): Observable<any> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.delete(`${API_URL}/publicacoes/${id}`, { headers });
  }

  alterarStatus(id: number, status: 'ativo' | 'em_negociacao' | 'recuperado'): Observable<any> {
    const token = this.authService.obterToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.patch(`${API_URL}/publicacoes/${id}/status`, { status }, { headers });
  }
}
