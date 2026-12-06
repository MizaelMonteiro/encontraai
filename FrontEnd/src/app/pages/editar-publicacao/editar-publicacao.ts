import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Categoria } from '../../models/categoria.model';
import { Publicacao } from '../../models/publicacao.model';

import { CategoriaService } from '../../services/categoria-service';
import { PublicacaoService } from '../../services/publicacao-service';

@Component({
  selector: 'app-editar-publicacao',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './editar-publicacao.html',
  styleUrl: './editar-publicacao.scss'
})
export class EditarPublicacao implements OnInit {

  id = 0;
  categorias: Categoria[] = [];

  carregando = true;
  salvando = false;

  mensagemErro = '';
  mensagemSucesso = '';

  dados = {
    tipo: 'perdido' as 'perdido' | 'encontrado',
    titulo: '',
    descricao: '',
    categoria_id: 0,
    data_ocorrencia: '',
    local: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private publicacaoService: PublicacaoService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.id) || this.id <= 0) {
      this.mensagemErro = 'Identificador de publicação inválido.';
      this.carregando = false;
      return;
    }

    this.carregarCategorias();
    this.carregarPublicacao();
  }

  carregarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (resposta) => {
        this.categorias = resposta;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
      }
    });
  }

  carregarPublicacao(): void {
    this.publicacaoService.buscarPorId(this.id).subscribe({
      next: (publicacao: Publicacao) => {
        this.dados = {
          tipo: publicacao.tipo,
          titulo: publicacao.titulo,
          descricao: publicacao.descricao,
          categoria_id: publicacao.categoria_id ?? 0,
          data_ocorrencia: publicacao.data_ocorrencia
            ? publicacao.data_ocorrencia.substring(0, 10)
            : '',
          local: publicacao.local
        };

        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar publicação:', erro);

        this.mensagemErro =
          erro.status === 404
            ? 'Publicação não encontrada.'
            : 'Não foi possível carregar a publicação.';

        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }

  salvarAlteracoes(): void {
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

    this.salvando = true;

    this.publicacaoService.editar(this.id, this.dados).subscribe({
      next: (resposta) => {
        this.mensagemSucesso =
          resposta.mensagem || 'Publicação atualizada com sucesso!';

        this.salvando = false;
        this.cdr.markForCheck();

        setTimeout(() => {
          this.router.navigateByUrl('/minhas-publicacoes');
        }, 1500);
      },
      error: (erro) => {
        console.error('Erro ao editar publicação:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível atualizar a publicação.';

        this.salvando = false;
        this.cdr.markForCheck();
      }
    });
  }
}