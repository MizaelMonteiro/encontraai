import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { DenunciaService } from '../../services/denuncia-service';

@Component({
  selector: 'app-denunciar-publicacao',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './denunciar-publicacao.html',
  styleUrl: './denunciar-publicacao.scss',
})
export class DenunciarPublicacao {
  publicacaoId: number;

  motivos = [
    'Conteúdo inadequado',
    'Informações falsas',
    'Publicação duplicada',
    'Objeto não relacionado',
    'Outro',
  ];

  dados = {
    motivo: '',
    descricao: '',
  };

  carregando = false;
  mensagemErro = '';
  mensagemSucesso = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private denunciaService: DenunciaService,
  ) {
    this.publicacaoId = Number(this.route.snapshot.paramMap.get('id'));
  }

  enviarDenuncia(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    if (!Number.isInteger(this.publicacaoId) || this.publicacaoId <= 0) {
      this.mensagemErro = 'Identificador de publicação inválido.';
      return;
    }

    if (!this.dados.motivo) {
      this.mensagemErro = 'Selecione o motivo da denúncia.';
      return;
    }

    this.carregando = true;

    this.denunciaService
      .criar({
        publicacao_id: this.publicacaoId,
        motivo: this.dados.motivo,
        descricao: this.dados.descricao.trim(),
      })
      .subscribe({
        next: (resposta) => {
          this.mensagemSucesso = resposta.mensagem || 'Denúncia enviada com sucesso!';

          this.carregando = false;

          setTimeout(() => {
            this.router.navigateByUrl('/minhas-denuncias');
          }, 1500);
        },
        error: (erro) => {
          console.error('Erro ao registrar denúncia:', erro);

          this.mensagemErro = erro.error?.mensagem || 'Não foi possível enviar a denúncia.';

          this.carregando = false;
        },
      });
  }
}
