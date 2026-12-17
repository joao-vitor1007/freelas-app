import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { environment } from '../../environments/environment';
import { Cadastro } from './cadastro';

describe('Cadastro', () => {
  let component: Cadastro;
  let fixture: ComponentFixture<Cadastro>;
  let http: HttpTestingController;
  let router: Router;

  const dadosBase = {
    nome: 'Nome Teste',
    email: 'contato@teste.com',
    telefone: '(11) 91234-5678',
    senha: 'senha-de-teste',
    confirmarSenha: 'senha-de-teste',
  };

  function preencherFreelancer() {
    component.selecionarPerfil('FREELANCER');
    component.cadastroForm.patchValue({
      ...dadosBase,
      cpf: '529.982.247-25',
      funcao: 'GARCOM',
    });
  }

  function preencherRestaurante() {
    component.selecionarPerfil('RESTAURANTE');
    component.cadastroForm.patchValue({
      ...dadosBase,
      cnpj: '11.222.333/0001-81',
      endereco: 'Rua Teste, 100',
      tipo: 'PIZZARIA',
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cadastro],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Cadastro);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('troca o rótulo do nome conforme o perfil', () => {
    expect(component.rotuloNome()).toBe('Nome completo');

    component.selecionarPerfil('RESTAURANTE');

    expect(component.rotuloNome()).toBe('Nome do restaurante');
  });

  it('habilita só os campos do perfil escolhido', () => {
    const { cpf, funcao, cnpj, endereco, tipo } = component.cadastroForm.controls;

    expect([cpf.enabled, funcao.enabled, cnpj.disabled, endereco.disabled, tipo.disabled]).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);

    component.selecionarPerfil('RESTAURANTE');

    expect([cpf.disabled, funcao.disabled, cnpj.enabled, endereco.enabled, tipo.enabled]).toEqual([
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  it('não chama a API com o formulário inválido', () => {
    component.criarConta();

    http.expectNone(`${environment.apiUrl}/auth/cadastro/freelancer`);
    expect(component.cadastroForm.controls.nome.touched).toBe(true);
  });

  it('recusa senhas diferentes', () => {
    preencherFreelancer();
    component.cadastroForm.patchValue({ confirmarSenha: 'outra-senha' });

    component.criarConta();

    http.expectNone(`${environment.apiUrl}/auth/cadastro/freelancer`);
    expect(component.cadastroForm.hasError('senhasDiferentes')).toBe(true);
  });

  it('recusa CPF com quantidade errada de números', () => {
    preencherFreelancer();
    component.cadastroForm.patchValue({ cpf: '123' });

    expect(component.cadastroForm.controls.cpf.invalid).toBe(true);
  });

  it('envia o freelancer só com números no CPF e no telefone e vai para o login', () => {
    preencherFreelancer();

    component.criarConta();

    const requisicao = http.expectOne(`${environment.apiUrl}/auth/cadastro/freelancer`);
    expect(requisicao.request.body).toEqual({
      nome: 'Nome Teste',
      email: 'contato@teste.com',
      senha: 'senha-de-teste',
      telefone: '11912345678',
      cpf: '52998224725',
      funcao: 'GARCOM',
    });

    requisicao.flush({
      id: 1,
      nome: 'Nome Teste',
      email: 'contato@teste.com',
      perfil: 'FREELANCER',
    });

    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { conta: 'criada' } });
  });

  it('envia o restaurante com CNPJ, endereço e tipo', () => {
    preencherRestaurante();

    component.criarConta();

    const requisicao = http.expectOne(`${environment.apiUrl}/auth/cadastro/restaurante`);
    expect(requisicao.request.body).toEqual({
      nome: 'Nome Teste',
      email: 'contato@teste.com',
      senha: 'senha-de-teste',
      telefone: '11912345678',
      cnpj: '11222333000181',
      endereco: 'Rua Teste, 100',
      tipo: 'PIZZARIA',
    });

    requisicao.flush({
      id: 2,
      nome: 'Nome Teste',
      email: 'contato@teste.com',
      perfil: 'RESTAURANTE',
    });

    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { conta: 'criada' } });
  });

  it('mostra a mensagem da API quando o e-mail já existe', () => {
    preencherRestaurante();

    component.criarConta();

    http
      .expectOne(`${environment.apiUrl}/auth/cadastro/restaurante`)
      .flush(
        {
          code: 'CONFLITO',
          message: 'Já existe uma conta com esse e-mail. Entre ou recupere a senha.',
        },
        { status: 409, statusText: 'Conflict' },
      );

    expect(component.erroCadastro()).toBe(
      'Já existe uma conta com esse e-mail. Entre ou recupere a senha.',
    );
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
