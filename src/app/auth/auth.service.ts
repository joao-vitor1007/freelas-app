import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  CadastroFreelancerRequest,
  CadastroRestauranteRequest,
  LoginRequest,
  LoginResponse,
  Perfil,
  UsuarioResponse,
} from './auth.types';

const CHAVE_SESSAO = 'freelas_sessao';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly urlApi = `${environment.apiUrl}/auth`;

  entrar(credenciais: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.urlApi}/login`, credenciais)
      .pipe(tap((sessao) => this.salvarSessao(sessao)));
  }

  cadastrarFreelancer(dados: CadastroFreelancerRequest): Observable<UsuarioResponse> {
    return this.http.post<UsuarioResponse>(`${this.urlApi}/cadastro/freelancer`, dados);
  }

  cadastrarRestaurante(dados: CadastroRestauranteRequest): Observable<UsuarioResponse> {
    return this.http.post<UsuarioResponse>(`${this.urlApi}/cadastro/restaurante`, dados);
  }
  sair(): void {
    localStorage.removeItem(CHAVE_SESSAO);
  }

  consultarToken(): string | null {
    return this.consultarSessao()?.token ?? null;
  }

  consultarPerfil(): Perfil | null {
    return this.consultarSessao()?.perfil ?? null;
  }

  consultarNome(): string | null {
    return this.consultarSessao()?.nome ?? null;
  }

  estaAutenticado(): boolean {
    return this.consultarToken() !== null;
  }

  private consultarSessao(): (LoginResponse & { expiraEm: number }) | null {
    const texto = localStorage.getItem(CHAVE_SESSAO);

    if (!texto) {
      return null;
    }

    try {
      const sessao = JSON.parse(texto) as LoginResponse & { expiraEm: number };

      if (sessao.expiraEm <= Date.now()) {
        this.sair();

        return null;
      }

      return sessao;
    } catch {
      this.sair();

      return null;
    }
  }

  private salvarSessao(sessao: LoginResponse): void {
    const expiraEm = Date.now() + sessao.expiraEmSegundos * 1000;

    localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ ...sessao, expiraEm }));
  }
}
