import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { environment } from '../../environments/environment';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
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

  it('não chama a API com o formulário inválido', () => {
    component.loginFreelancer();

    http.expectNone(`${environment.apiUrl}/auth/login`);
    expect(component.loginForm.controls.email.touched).toBe(true);
  });

  it('envia e-mail, senha e perfil e vai para a tela do perfil', () => {
    component.loginForm.setValue({ email: 'maria@teste.com', password: 'senha-de-teste' });

    component.loginRestaurant();

    const requisicao = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(requisicao.request.body).toEqual({
      email: 'maria@teste.com',
      senha: 'senha-de-teste',
      perfil: 'RESTAURANTE',
    });

    requisicao.flush({
      token: 'token-de-teste',
      tipo: 'Bearer',
      expiraEmSegundos: 3600,
      nome: 'Maria Teste',
      perfil: 'RESTAURANTE',
    });

    expect(router.navigate).toHaveBeenCalledWith(['/restaurante/criar-freela']);
    expect(component.carregando()).toBe(false);
  });

  it('mostra a mensagem devolvida pela API quando o login é recusado', () => {
    component.loginForm.setValue({ email: 'maria@teste.com', password: 'errada' });

    component.loginFreelancer();

    http
      .expectOne(`${environment.apiUrl}/auth/login`)
      .flush(
        { code: 'CREDENCIAIS_INVALIDAS', message: 'E-mail, senha ou perfil inválidos.' },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(component.erroLogin()).toBe('E-mail, senha ou perfil inválidos.');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
