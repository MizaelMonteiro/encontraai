import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Categoria } from '../../models/categoria.model';
import { CategoriaService } from '../../services/categoria-service';
import { PublicacaoService } from '../../services/publicacao-service';

@Component({
  selector: 'app-nova-publicacao',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './nova-publicacao.html',
  styleUrl: './nova-publicacao.scss',
})
export class NovaPublicacao implements OnInit {
  categorias: Categoria[] = [];

  dados = {
    tipo: 'perdido' as 'perdido' | 'encontrado',
    titulo: '',
    descricao: '',
    categoria_id: 0,
    data_ocorrencia: '',
    local: '',
  };

  carregando = false;
  mensagemSucesso = '';
  mensagemErro = '';
  imagensSelecionadas: File[] = [];
  previews: string[] = [];

  constructor(
    private categoriaService: CategoriaService,
    private publicacaoService: PublicacaoService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.categoriaService.listar().subscribe({
      next: (resposta) => {
        this.categorias = resposta;
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
        this.mensagemErro = 'Não foi possível carregar as categorias.';
      },
    });
  }

  criarPublicacao(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (
      !this.dados.titulo.trim() ||
      !this.dados.descricao.trim() ||
      !this.dados.local.trim() ||
      !this.dados.data_ocorrencia ||
      this.dados.categoria_id <= 0
    ) {
      this.mensagemErro = 'Preencha todos os campos.';
      return;
    }

    this.carregando = true;

    this.publicacaoService.criar(this.dados).subscribe({
      next: (resposta) => {
        const idPublicacao = resposta.publicacao?.id ?? resposta.id;

        if (this.imagensSelecionadas.length > 0) {
          if (!idPublicacao) {
            this.mensagemErro =
              'Publicação criada, mas não foi possível identificar seu ID para enviar as imagens.';
            this.carregando = false;
            return;
          }

          this.publicacaoService.enviarImagens(idPublicacao, this.imagensSelecionadas).subscribe({
            next: () => {
              this.mensagemSucesso = 'Publicação e imagens cadastradas com sucesso!';
              this.carregando = false;

              setTimeout(() => {
                this.router.navigateByUrl('/inicio');
              }, 1500);
            },
            error: (erro) => {
              console.error('Erro ao enviar imagens:', erro);
              this.mensagemErro =
                'A publicação foi criada, mas ocorreu um erro ao enviar as imagens.';
              this.carregando = false;
            },
          });
        } else {
          this.mensagemSucesso = 'Publicação criada com sucesso!';
          this.carregando = false;

          setTimeout(() => {
            this.router.navigateByUrl('/inicio');
          }, 1500);
        }
      },
      error: (erro) => {
        console.error('Erro ao criar publicação:', erro);

        this.mensagemErro = erro.error?.mensagem || 'Não foi possível criar a publicação.';

        this.carregando = false;
      },
    });
  }
  selecionarImagens(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    const arquivos = Array.from(input.files);

    if (this.imagensSelecionadas.length + arquivos.length > 5) {
      this.mensagemErro = 'Você pode enviar no máximo 5 imagens.';
      input.value = '';
      return;
    }

    for (const arquivo of arquivos) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)) {
        this.mensagemErro = 'Utilize imagens JPG, PNG ou WEBP.';
        input.value = '';
        return;
      }

      if (arquivo.size > 5 * 1024 * 1024) {
        this.mensagemErro = 'Cada imagem deve ter no máximo 5 MB.';
        input.value = '';
        return;
      }
    }

    this.mensagemErro = '';

    this.imagensSelecionadas.push(...arquivos);

    this.previews = this.imagensSelecionadas.map((imagem) => URL.createObjectURL(imagem));

    input.value = '';
  }

  removerImagem(indice: number): void {
    URL.revokeObjectURL(this.previews[indice]);

    this.imagensSelecionadas.splice(indice, 1);
    this.previews.splice(indice, 1);
  }
}
