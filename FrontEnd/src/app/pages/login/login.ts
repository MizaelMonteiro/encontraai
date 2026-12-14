import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  email = '';
  senha = '';

  mensagemErro = '';

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  entrar(): void {
    this.mensagemErro = '';

    if (!this.email || !this.senha) {
      this.mensagemErro = 'Informe o e-mail e a senha.';
      return;
    }

    this.authService
      .login({
        email: this.email,
        senha: this.senha,
      })
      .subscribe({
        next: (resposta) => {
          this.authService.salvarAutenticacao(resposta);

          this.router.navigate(['/inicio']);
        },

        error: (erro) => {
          this.mensagemErro = erro.error?.mensagem || 'Erro ao realizar login.';
        },
      });
  }
}
