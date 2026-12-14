import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Publicacao } from '../../models/publicacao.model';
import { Categoria } from '../../models/categoria.model';

import { PublicacaoService, FiltrosPublicacao } from '../../services/publicacao-service';
import { CategoriaService } from '../../services/categoria-service';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { Usuario } from '../../models/usuario.model';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio implements OnInit {
  publicacoes: Publicacao[] = [];
  categorias: Categoria[] = [];

  carregando = true;
  mensagemErro = '';

  filtros: FiltrosPublicacao = {};

  usuarioAtual: Usuario | null = null;

  constructor(
    private publicacaoService: PublicacaoService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.carregarCategorias();
    this.carregarPublicacoes();
    this.usuarioAtual = this.authService.obterUsuario();
  }

  carregarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (resposta) => {
        this.categorias = resposta;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
      },
    });
  }

  carregarPublicacoes(): void {
    this.carregando = true;
    this.mensagemErro = '';

    this.publicacaoService.listar(this.filtros).subscribe({
      next: (resposta) => {
        this.publicacoes = resposta;
        this.carregando = false;
        this.cdr.markForCheck();
      },

      error: (erro) => {
        console.error('Erro ao carregar publicações:', erro);

        this.mensagemErro = 'Não foi possível carregar as publicações.';
        this.carregando = false;

        this.cdr.markForCheck();
      },
    });
  }

  pesquisar(): void {
    this.carregarPublicacoes();
  }

  limparFiltros(): void {
    this.filtros = {};
    this.carregarPublicacoes();
  }
  sair(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
