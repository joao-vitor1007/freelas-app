import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { FuncaoFreelancer, Perfil, TipoRestaurante } from '../auth/auth.types';

const TAMANHO_MINIMO_SENHA = 8;
const TAMANHO_MAXIMO_SENHA = 72;

function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

// Aceita o valor com ou sem máscara; a conferência dos dígitos verificadores é da API.
function quantidadeDeDigitos(minimo: number, maximo = minimo): ValidatorFn {
  return (controle: AbstractControl): ValidationErrors | null => {
    const quantidade = somenteDigitos(controle.value ?? '').length;

    return quantidade >= minimo && quantidade <= maximo ? null : { digitosInvalidos: true };
  };
}

function senhasIguais(grupo: AbstractControl): ValidationErrors | null {
  const senha = grupo.get('senha')?.value;
  const confirmacao = grupo.get('confirmarSenha')?.value;

  return senha === confirmacao ? null : { senhasDiferentes: true };
}

@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.html',
})
export class Cadastro {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly perfis: { valor: Perfil; rotulo: string }[] = [
    { valor: 'FREELANCER', rotulo: 'Sou freelancer' },
    { valor: 'RESTAURANTE', rotulo: 'Sou restaurante' },
  ];

  readonly funcoes: { valor: FuncaoFreelancer; rotulo: string }[] = [
    { valor: 'GARCOM', rotulo: 'Garçom' },
    { valor: 'COZINHEIRO', rotulo: 'Cozinheiro' },
    { valor: 'AUXILIAR_DE_COZINHA', rotulo: 'Auxiliar de cozinha' },
    { valor: 'CHAPEIRO', rotulo: 'Chapeiro' },
    { valor: 'PIZZAIOLO', rotulo: 'Pizzaiolo' },
    { valor: 'BARMAN', rotulo: 'Barman' },
    { valor: 'ATENDENTE', rotulo: 'Atendente' },
    { valor: 'ENTREGADOR', rotulo: 'Entregador' },
    { valor: 'OUTRA', rotulo: 'Outra' },
  ];

  readonly tiposRestaurante: { valor: TipoRestaurante; rotulo: string }[] = [
    { valor: 'LANCHONETE', rotulo: 'Lanchonete' },
    { valor: 'HAMBURGUERIA', rotulo: 'Hamburgueria' },
    { valor: 'PIZZARIA', rotulo: 'Pizzaria' },
    { valor: 'RESTAURANTE', rotulo: 'Restaurante' },
    { valor: 'CAFETERIA', rotulo: 'Cafeteria' },
    { valor: 'PADARIA', rotulo: 'Padaria' },
    { valor: 'BAR', rotulo: 'Bar' },
    { valor: 'SORVETERIA', rotulo: 'Sorveteria' },
    { valor: 'CHURRASCARIA', rotulo: 'Churrascaria' },
    { valor: 'OUTRO', rotulo: 'Outro' },
  ];

  readonly erroCadastro = signal<string | null>(null);
  readonly carregando = signal(false);

  // Os campos do perfil que não foi escolhido ficam desabilitados e não entram na validação.
  readonly cadastroForm = this.fb.nonNullable.group(
    {
      perfil: this.fb.nonNullable.control<Perfil>('FREELANCER'),
      nome: ['', [Validators.required, Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      senha: [
        '',
        [
          Validators.required,
          Validators.minLength(TAMANHO_MINIMO_SENHA),
          Validators.maxLength(TAMANHO_MAXIMO_SENHA),
        ],
      ],
      confirmarSenha: ['', Validators.required],
      telefone: ['', [Validators.required, quantidadeDeDigitos(10, 11)]],
      cpf: ['', [Validators.required, quantidadeDeDigitos(11)]],
      funcao: this.fb.nonNullable.control<FuncaoFreelancer | ''>('', Validators.required),
      cnpj: ['', [Validators.required, quantidadeDeDigitos(14)]],
      endereco: ['', [Validators.required, Validators.maxLength(255)]],
      tipo: this.fb.nonNullable.control<TipoRestaurante | ''>('', Validators.required),
    },
    { validators: senhasIguais },
  );

  readonly perfilSelecionado = toSignal(this.cadastroForm.controls.perfil.valueChanges, {
    initialValue: this.cadastroForm.controls.perfil.value,
  });

  readonly rotuloNome = computed(() =>
    this.perfilSelecionado() === 'RESTAURANTE' ? 'Nome do restaurante' : 'Nome completo',
  );

  constructor() {
    this.habilitarCamposDoPerfil('FREELANCER');
  }

  selecionarPerfil(perfil: Perfil) {
    this.cadastroForm.controls.perfil.setValue(perfil);
    this.habilitarCamposDoPerfil(perfil);
  }

  criarConta() {
    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();

      return;
    }

    this.erroCadastro.set(null);
    this.carregando.set(true);

    const valores = this.cadastroForm.getRawValue();
    const base = {
      nome: valores.nome,
      email: valores.email,
      senha: valores.senha,
      telefone: somenteDigitos(valores.telefone),
    };

    const chamada =
      valores.perfil === 'RESTAURANTE'
        ? this.authService.cadastrarRestaurante({
            ...base,
            cnpj: somenteDigitos(valores.cnpj),
            endereco: valores.endereco,
            tipo: valores.tipo as TipoRestaurante,
          })
        : this.authService.cadastrarFreelancer({
            ...base,
            cpf: somenteDigitos(valores.cpf),
            funcao: valores.funcao as FuncaoFreelancer,
          });

    chamada.subscribe({
      next: () => {
        this.carregando.set(false);
        this.router.navigate(['/login'], { queryParams: { conta: 'criada' } });
      },
      error: (erro: HttpErrorResponse) => {
        this.carregando.set(false);
        this.erroCadastro.set(this.mensagemDeErro(erro));
      },
    });
  }

  private habilitarCamposDoPerfil(perfil: Perfil) {
    const { cpf, funcao, cnpj, endereco, tipo } = this.cadastroForm.controls;
    const doFreelancer = [cpf, funcao];
    const doRestaurante = [cnpj, endereco, tipo];

    const [habilitar, desabilitar] =
      perfil === 'FREELANCER' ? [doFreelancer, doRestaurante] : [doRestaurante, doFreelancer];

    habilitar.forEach((controle) => controle.enable());
    desabilitar.forEach((controle) => controle.disable());
  }

  private mensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente em instantes.';
    }

    return erro.error?.message ?? 'Não foi possível criar a conta. Tente novamente.';
  }
}
