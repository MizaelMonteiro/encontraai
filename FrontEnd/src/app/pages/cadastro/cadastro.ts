import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.scss',
})
export class Cadastro {
  nome = '';
  email = '';
  senha = '';
  confirmarSenha = '';

  mensagem = '';
  erro = '';

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  cadastrar(): void {
    this.mensagem = '';
    this.erro = '';

    if (!this.nome || !this.email || !this.senha || !this.confirmarSenha) {
      this.erro = 'Preencha todos os campos.';
      return;
    }

    if (this.senha !== this.confirmarSenha) {
      this.erro = 'As senhas não coincidem.';
      return;
    }

    this.authService
      .cadastrar({
        nome: this.nome,
        email: this.email,
        senha: this.senha,
      })
      .subscribe({
        next: (resposta) => {
          this.mensagem = resposta.mensagem;

          setTimeout(() => {
            this.router.navigateByUrl('/login');
          }, 1500);
        },

        error: (erro) => {
          this.erro = erro.error?.mensagem || 'Erro ao realizar cadastro.';
        },
      });
  }
}
