import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  Denuncia,
  DenunciaService
} from '../../services/denuncia-service';

@Component({
  selector: 'app-minhas-denuncias',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './minhas-denuncias.html',
  styleUrl: './minhas-denuncias.scss'
})
export class MinhasDenuncias implements OnInit {

  denuncias: Denuncia[] = [];
  carregando = true;
  mensagemErro = '';

  constructor(
    private denunciaService: DenunciaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.denunciaService.listarMinhas().subscribe({
      next: (resposta) => {
        this.denuncias = resposta;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: (erro) => {
        console.error('Erro ao carregar denúncias:', erro);

        this.mensagemErro =
          erro.error?.mensagem || 'Não foi possível carregar suas denúncias.';

        this.carregando = false;
        this.cdr.markForCheck();
      }
    });
  }
}