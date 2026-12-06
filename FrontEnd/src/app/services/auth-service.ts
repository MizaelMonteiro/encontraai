import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Usuario } from '../models/usuario.model';

const API_URL = 'http://localhost:3000/api';

interface RespostaLogin {
  mensagem: string;
  token: string;
  usuario: Usuario;
}

interface RespostaCadastro {
  mensagem: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private tokenKey = 'token';
  private usuarioKey = 'usuario';

  constructor(private http: HttpClient) {}

  // Cadastro de usuário
  cadastrar(dados: {
    nome: string;
    email: string;
    senha: string;
  }): Observable<RespostaCadastro> {

    return this.http.post<RespostaCadastro>(
      `${API_URL}/usuarios`,
      dados
    );
  }

  // Login
  login(dados: {
    email: string;
    senha: string;
  }): Observable<RespostaLogin> {

    return this.http.post<RespostaLogin>(
      `${API_URL}/auth/login`,
      dados
    );
  }

  // Armazena os dados após o login
  salvarAutenticacao(resposta: RespostaLogin): void {

    localStorage.setItem(this.tokenKey, resposta.token);

    localStorage.setItem(
      this.usuarioKey,
      JSON.stringify(resposta.usuario)
    );
  }

  // Recupera o token
  obterToken(): string | null {

    return localStorage.getItem(this.tokenKey);
  }

  // Recupera os dados do usuário
  obterUsuario(): Usuario | null {

    const usuario = localStorage.getItem(this.usuarioKey);

    return usuario ? JSON.parse(usuario) as Usuario : null;
  }

  // Verifica se existe usuário autenticado
  estaAutenticado(): boolean {

    return this.obterToken() !== null;
  }

  // Encerra a sessão
  logout(): void {

    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.usuarioKey);
  }
}