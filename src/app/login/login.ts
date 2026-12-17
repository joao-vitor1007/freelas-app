import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { Perfil } from '../auth/auth.types';

const DESTINO_POR_PERFIL: Record<Perfil, string> = {
  FREELANCER: '/freelancer/freelas',
  RESTAURANTE: '/restaurante/criar-freela',
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  showForgot = false;
  forgotSent = false;

  readonly erroLogin = signal<string | null>(null);
  readonly carregando = signal(false);
  readonly contaCriada = this.route.snapshot.queryParamMap.get('conta') === 'criada';

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loginFreelancer() {
    this.entrar('FREELANCER');
  }

  loginRestaurant() {
    this.entrar('RESTAURANTE');
  }

  createAccount() {
    this.router.navigate(['/cadastro']);
  }

  sendInstructions() {
    console.log(this.forgotForm.value);

    this.forgotSent = true;
  }

  backToLogin() {
    this.showForgot = false;
    this.forgotSent = false;
  }

  private entrar(perfil: Perfil) {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();

      return;
    }

    const { email, password } = this.loginForm.getRawValue();

    this.erroLogin.set(null);
    this.carregando.set(true);

    this.authService.entrar({ email, senha: password, perfil }).subscribe({
      next: () => {
        this.carregando.set(false);
        this.router.navigate([DESTINO_POR_PERFIL[perfil]]);
      },
      error: (erro: HttpErrorResponse) => {
        this.carregando.set(false);
        this.erroLogin.set(this.mensagemDeErro(erro));
      },
    });
  }

  private mensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente em instantes.';
    }

    return erro.error?.message ?? 'Não foi possível entrar. Tente novamente.';
  }
}
