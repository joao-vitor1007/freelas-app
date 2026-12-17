import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { environment } from '../../environments/environment';
import { CriarFreela } from './criar-freela';

describe('CriarFreela', () => {
  let component: CriarFreela;
  let fixture: ComponentFixture<CriarFreela>;
  let http: HttpTestingController;
  let router: Router;

  function dataEmDias(dias: number): string {
    const data = new Date();
    data.setDate(data.getDate() + dias);

    return [
      data.getFullYear(),
      String(data.getMonth() + 1).padStart(2, '0'),
      String(data.getDate()).padStart(2, '0'),
    ].join('-');
  }

  function preencherFormulario() {
    component.selecionarCargo('GARCOM');
    component.freelaForm.patchValue({
      quantidadeVagas: 3,
      valorPorProfissional: 150,
      dataServico: dataEmDias(1),
      horarioInicio: '18:00',
      horarioFim: '23:00',
      endereco: '  Rua Teste, 100 ',
      tipoServico: 'HAPPY_HOUR',
      descricao: 'Atender as mesas.',
      requisitos: '   ',
    });
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CriarFreela],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CriarFreela);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('não envia o formulário vazio', () => {
    component.publicar();

    http.expectNone(`${environment.apiUrl}/freelas`);
    expect(component.freelaForm.touched).toBe(true);
  });

  it('recusa data anterior a hoje', () => {
    preencherFormulario();
    component.freelaForm.patchValue({ dataServico: dataEmDias(-1) });

    expect(component.freelaForm.controls.dataServico.hasError('dataNoPassado')).toBe(true);
  });

  it('recusa horário de término igual ao de início', () => {
    preencherFormulario();
    component.freelaForm.patchValue({ horarioFim: '18:00' });

    expect(component.freelaForm.hasError('horariosIguais')).toBe(true);
  });

  it('publica o freela e vai para os freelas publicados', () => {
    preencherFormulario();

    component.publicar();

    const requisicao = http.expectOne(`${environment.apiUrl}/freelas`);

    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      cargo: 'GARCOM',
      quantidadeVagas: 3,
      valorPorProfissional: 150,
      dataServico: dataEmDias(1),
      horarioInicio: '18:00',
      horarioFim: '23:00',
      endereco: 'Rua Teste, 100',
      tipoServico: 'HAPPY_HOUR',
      descricao: 'Atender as mesas.',
      requisitos: null,
    });

    requisicao.flush({});

    expect(router.navigate).toHaveBeenCalledWith(['/restaurante/freelas-publicados']);
  });

  it('mostra a mensagem da API quando a publicação falha', () => {
    preencherFormulario();

    component.publicar();
    http
      .expectOne(`${environment.apiUrl}/freelas`)
      .flush(
        { code: 'REGRA_DE_NEGOCIO', message: 'A data do serviço não pode ser anterior a hoje.' },
        { status: 400, statusText: 'Bad Request' },
      );

    expect(component.erroPublicacao()).toBe('A data do serviço não pode ser anterior a hoje.');
    expect(component.carregando()).toBe(false);
  });
});
