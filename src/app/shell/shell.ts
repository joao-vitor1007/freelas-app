import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { Perfil } from '../auth/auth.types';

interface ItemDoMenu {
  rotulo: string;
  rota: string;
  icone: 'adicionar' | 'lista';
}

const MENU_POR_PERFIL: Record<Perfil, ItemDoMenu[]> = {
  RESTAURANTE: [
    { rotulo: 'Criar Freela', rota: '/restaurante/criar-freela', icone: 'adicionar' },
    { rotulo: 'Freelas publicados', rota: '/restaurante/freelas-publicados', icone: 'lista' },
  ],
  FREELANCER: [{ rotulo: 'Freelas', rota: '/freelancer/freelas', icone: 'lista' }],
};

const ROTULO_DO_PERFIL: Record<Perfil, string> = {
  RESTAURANTE: 'Estabelecimento',
  FREELANCER: 'Freelancer',
};

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly perfil: Perfil = this.authService.consultarPerfil() ?? 'FREELANCER';

  readonly itensDoMenu = MENU_POR_PERFIL[this.perfil];
  readonly rotuloDoPerfil = ROTULO_DO_PERFIL[this.perfil];
  readonly nomeDoUsuario = this.authService.consultarNome() ?? '';
  readonly inicialDoUsuario = computed(() => this.nomeDoUsuario.charAt(0).toUpperCase());

  sair() {
    this.authService.sair();
    this.router.navigate(['/login']);
  }
}
