import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

import { FreelaCard } from '../freela-card/freela-card';
import { FreelaService } from '../freela/freela.service';
import { Freela } from '../freela/freela.types';

@Component({
  selector: 'app-freelas-publicados',
  imports: [FreelaCard],
  templateUrl: './freelas-publicados.html',
})
export class FreelasPublicados {
  private readonly freelaService = inject(FreelaService);

  readonly freelas = signal<Freela[]>([]);
  readonly carregando = signal(true);
  readonly erroConsulta = signal<string | null>(null);

  constructor() {
    this.consultarFreelas();
  }

  consultarFreelas() {
    this.erroConsulta.set(null);
    this.carregando.set(true);

    this.freelaService.consultarPublicados().subscribe({
      next: (freelas) => {
        this.freelas.set(freelas);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.carregando.set(false);
        this.erroConsulta.set(this.mensagemDeErro(erro));
      },
    });
  }

  private mensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente em instantes.';
    }

    return erro.error?.message ?? 'Não foi possível carregar os freelas. Tente novamente.';
  }
}
