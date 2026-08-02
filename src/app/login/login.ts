import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  showForgot = false;
  forgotSent = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loginFreelancer() {
    console.log(this.loginForm.value);

    this.router.navigate(['/freelancer-dashboard']);
  }

  loginRestaurant() {
    console.log(this.loginForm.value);

    this.router.navigate(['/restaurant-dashboard']);
  }

  createAccount() {
    this.router.navigate(['/signup']);
  }

  sendInstructions() {
    console.log(this.forgotForm.value);

    this.forgotSent = true;
  }

  backToLogin() {
    this.showForgot = false;
    this.forgotSent = false;
  }
}
