import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { FuncaoFreelancer } from '../auth/auth.types';
import { formatarData, formatarHorario, formatarValor } from '../freela/freela.formatacao';
import { CARGOS, TIPOS_SERVICO, rotuloDoCargo } from '../freela/freela.rotulos';
import { FreelaService } from '../freela/freela.service';
import { TipoServico } from '../freela/freela.types';

const MAXIMO_DE_VAGAS = 100;
const TAMANHO_MAXIMO_ENDERECO = 255;
const TAMANHO_MAXIMO_DESCRICAO = 2000;
const TAMANHO_MAXIMO_REQUISITOS = 1000;

function hoje(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');

  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// Datas no formato ISO (aaaa-mm-dd) se comparam como texto.
function dataNaoAnteriorAHoje(controle: AbstractControl): ValidationErrors | null {
  const data: string = controle.value;

  return data && data < hoje() ? { dataNoPassado: true } : null;
}

function horariosDiferentes(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('horarioInicio')?.value;
  const fim = grupo.get('horarioFim')?.value;

  return inicio && inicio === fim ? { horariosIguais: true } : null;
}

@Component({
  selector: 'app-criar-freela',
  imports: [ReactiveFormsModule],
  templateUrl: './criar-freela.html',
})
export class CriarFreela {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly freelaService = inject(FreelaService);

  readonly cargos = CARGOS;
  readonly tiposServico = TIPOS_SERVICO;
  readonly dataMinima = hoje();

  readonly erroPublicacao = signal<string | null>(null);
  readonly carregando = signal(false);

  readonly freelaForm = this.fb.nonNullable.group(
    {
      cargo: this.fb.nonNullable.control<FuncaoFreelancer | ''>('', Validators.required),
      quantidadeVagas: this.fb.nonNullable.control(1, [
        Validators.required,
        Validators.min(1),
        Validators.max(MAXIMO_DE_VAGAS),
      ]),
      valorPorProfissional: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(0.01),
      ]),
      dataServico: ['', [Validators.required, dataNaoAnteriorAHoje]],
      horarioInicio: ['', Validators.required],
      horarioFim: ['', Validators.required],
      endereco: ['', [Validators.required, Validators.maxLength(TAMANHO_MAXIMO_ENDERECO)]],
      tipoServico: this.fb.nonNullable.control<TipoServico | ''>('', Validators.required),
      descricao: ['', [Validators.required, Validators.maxLength(TAMANHO_MAXIMO_DESCRICAO)]],
      requisitos: ['', Validators.maxLength(TAMANHO_MAXIMO_REQUISITOS)],
    },
    { validators: horariosDiferentes },
  );

  private readonly nomeDoRestaurante = this.authService.consultarNome() ?? '';

  readonly inicialDoRestaurante = this.nomeDoRestaurante.charAt(0).toUpperCase();

  private readonly valores = toSignal(this.freelaForm.valueChanges, {
    initialValue: this.freelaForm.getRawValue(),
  });

  readonly previa = computed(() => {
    const { cargo, dataServico, horarioInicio, horarioFim, endereco, valorPorProfissional } =
      this.valores();

    const cargoSelecionado = cargo ? rotuloDoCargo(cargo) : 'Cargo selecionado';
    const quando =
      dataServico && horarioInicio && horarioFim
        ? `${formatarData(dataServico)} · ${formatarHorario(horarioInicio)} às ${formatarHorario(horarioFim)}`
        : 'Data e horário definidos';

    return {
      titulo: `${cargoSelecionado} – ${this.nomeDoRestaurante}`,
      detalhe: endereco ? `${quando} · ${endereco}` : quando,
      valor: valorPorProfissional ? formatarValor(valorPorProfissional) : 'R$ —',
    };
  });

  selecionarCargo(cargo: FuncaoFreelancer) {
    this.freelaForm.controls.cargo.setValue(cargo);
    this.freelaForm.controls.cargo.markAsTouched();
  }

  publicar() {
    if (this.freelaForm.invalid) {
      this.freelaForm.markAllAsTouched();

      return;
    }

    this.erroPublicacao.set(null);
    this.carregando.set(true);

    const valores = this.freelaForm.getRawValue();

    this.freelaService
      .publicar({
        cargo: valores.cargo as FuncaoFreelancer,
        quantidadeVagas: valores.quantidadeVagas,
        valorPorProfissional: valores.valorPorProfissional as number,
        dataServico: valores.dataServico,
        horarioInicio: valores.horarioInicio,
        horarioFim: valores.horarioFim,
        endereco: valores.endereco.trim(),
        tipoServico: valores.tipoServico as TipoServico,
        descricao: valores.descricao.trim(),
        requisitos: valores.requisitos.trim() || null,
      })
      .subscribe({
        next: () => {
          this.carregando.set(false);
          this.router.navigate(['/restaurante/freelas-publicados']);
        },
        error: (erro: HttpErrorResponse) => {
          this.carregando.set(false);
          this.erroPublicacao.set(this.mensagemDeErro(erro));
        },
      });
  }

  private mensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente em instantes.';
    }

    return erro.error?.message ?? 'Não foi possível publicar o freela. Tente novamente.';
  }
}
