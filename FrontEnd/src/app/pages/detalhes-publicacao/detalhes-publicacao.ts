import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Publicacao } from '../../models/publicacao.model';
import { ImagemPublicacao } from '../../models/imagem-publicacao.model';

import { PublicacaoService } from '../../services/publicacao-service';
import { API_BASE_URL } from '../../api-config';

@Component({
  selector: 'app-detalhes-publicacao',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detalhes-publicacao.html',
  styleUrl: './detalhes-publicacao.scss',
})
export class DetalhesPublicacao implements OnInit {
  publicacao: Publicacao | null = null;
  imagens: ImagemPublicacao[] = [];

  carregando = true;
  mensagemErro = '';

  private readonly uploadsUrl = API_BASE_URL;

  constructor(
    private route: ActivatedRoute,
    private publicacaoService: PublicacaoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.mensagemErro = 'Identificador de publicação inválido.';
      this.carregando = false;
      return;
    }

    this.carregarPublicacao(id);
  }

  carregarPublicacao(id: number): void {
    this.publicacaoService.buscarPorId(id).subscribe({
      next: (resposta) => {
        this.publicacao = resposta;
        this.carregando = false;

        this.carregarImagens(id);

        this.cdr.markForCheck();
      },

      error: (erro) => {
        console.error('Erro ao consultar publicação:', erro);

        this.mensagemErro =
          erro.status === 404
            ? 'Publicação não encontrada.'
            : 'Não foi possível carregar os detalhes da publicação.';

        this.carregando = false;
        this.cdr.markForCheck();
      },
    });
  }

  carregarImagens(id: number): void {
    this.publicacaoService.listarImagens(id).subscribe({
      next: (resposta) => {
        this.imagens = resposta;
        this.cdr.markForCheck();
      },

      error: (erro) => {
        console.error('Erro ao carregar imagens:', erro);
      },
    });
  }

  obterUrlImagem(caminho: string): string {
    return `${this.uploadsUrl}${caminho}`;
  }
}
