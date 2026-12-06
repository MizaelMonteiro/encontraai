import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  AdminService,
  DenunciaAdmin
} from '../../services/admin-service';

import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {

  denuncias: DenunciaAdmin[] = [];

  carregando = true;
  autorizado = false;

  mensagemErro = '';
  mensagemSucesso = '';

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const usuario = this.authService.obterUsuario();

    if (!usuario || usuario.tipo !== 'administrador') {
      this.autorizado = false;
      this.carregando = false;
      return;
    }

    this.autorizado = true;
    this.carregarDenuncias();
  }

  carregarDenuncias(): void {
    this.carregando = true;
    this.mensagemErro = '';

    this.adminService.listarDenuncias().subscribe({
      next: (resposta) => {
        this.denuncias = resposta;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar denúncias:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível carregar as denúncias.';

        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }

  atualizarStatus(
    denuncia: DenunciaAdmin,
    status: 'pendente' | 'analisada' | 'resolvida'
  ): void {

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    this.adminService.atualizarStatus(denuncia.id, status).subscribe({
      next: () => {
        denuncia.status = status;

        this.mensagemSucesso = 'Status da denúncia atualizado com sucesso!';
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao atualizar denúncia:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível atualizar a denúncia.';

        this.cdr.markForCheck();
      }
    });
  }

  removerPublicacao(denuncia: DenunciaAdmin): void {

    const confirmar = confirm(
      'Tem certeza de que deseja remover a publicação denunciada?'
    );

    if (!confirmar) return;

    this.adminService.removerPublicacao(
      denuncia.publicacao_id
    ).subscribe({
      next: () => {
        this.mensagemSucesso = 'Publicação removida com sucesso!';
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao remover publicação:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível remover a publicação.';

        this.cdr.markForCheck();
      }
    });
  }

}