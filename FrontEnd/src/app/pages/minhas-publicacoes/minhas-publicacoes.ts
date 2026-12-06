import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Publicacao } from '../../models/publicacao.model';
import { PublicacaoService } from '../../services/publicacao-service';

@Component({
  selector: 'app-minhas-publicacoes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './minhas-publicacoes.html',
  styleUrl: './minhas-publicacoes.scss'
})
export class MinhasPublicacoes implements OnInit {

  publicacoes: Publicacao[] = [];
  carregando = true;
  mensagemErro = '';
  mensagemSucesso = '';

  constructor(
    private publicacaoService: PublicacaoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarPublicacoes();
  }

  carregarPublicacoes(): void {
    this.carregando = true;
    this.mensagemErro = '';

    this.publicacaoService.listarMinhas().subscribe({
      next: (resposta) => {
        this.publicacoes = resposta;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar publicações:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível carregar suas publicações.';

        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }

  excluirPublicacao(id: number): void {
    const confirmar = confirm(
      'Tem certeza de que deseja excluir esta publicação?'
    );

    if (!confirmar) return;

    this.publicacaoService.excluir(id).subscribe({
      next: () => {
        this.mensagemSucesso = 'Publicação excluída com sucesso!';

        this.publicacoes = this.publicacoes.filter(
          publicacao => publicacao.id !== id
        );

        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao excluir publicação:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível excluir a publicação.';

        this.cdr.markForCheck();
      }
    });
  }

  alterarStatus(
    id: number,
    status: 'ativo' | 'em_negociacao' | 'recuperado'
  ): void {

    this.publicacaoService.alterarStatus(id, status).subscribe({
      next: () => {
        const publicacao = this.publicacoes.find(
          item => item.id === id
        );

        if (publicacao) {
          publicacao.status = status;
        }

        this.mensagemSucesso = 'Status atualizado com sucesso!';
        this.mensagemErro = '';

        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao atualizar status:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível atualizar o status.';

        this.cdr.markForCheck();
      }
    });
  }

}