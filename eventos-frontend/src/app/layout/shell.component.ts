import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#conteudo">Ir para o conteúdo</a>

    <div class="shell">
      <header class="topbar">
        <button type="button" class="icon-btn" aria-controls="menu-lateral"
                [attr.aria-expanded]="menuAberto()" aria-label="Abrir ou fechar o menu"
                (click)="menuAberto.set(!menuAberto())">☰</button>
        <strong>Auditório Inteligente</strong>
      </header>

      <aside class="sidebar" id="menu-lateral" [class.aberto]="menuAberto()">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">AI</div>
          <div><strong>Auditório</strong><span>Inteligente · FCI</span></div>
        </div>

        <nav aria-label="Navegação principal" (click)="menuAberto.set(false)">
          <a routerLink="/eventos" routerLinkActive="ativo">Eventos</a>
          <a routerLink="/sessoes" routerLinkActive="ativo">Sessões</a>
          <a routerLink="/minhas-inscricoes" routerLinkActive="ativo">Minhas inscrições</a>

          @if (auth.ehAdmin()) {
            <p class="nav-titulo">Organização</p>
            <a routerLink="/admin/painel" routerLinkActive="ativo">Painel</a>
            <a routerLink="/admin/eventos" routerLinkActive="ativo">Gerenciar eventos</a>
            <a routerLink="/admin/sessoes" routerLinkActive="ativo">Gerenciar sessões</a>
            <a routerLink="/admin/inscricoes" routerLinkActive="ativo">Inscrições</a>
            <a routerLink="/admin/materiais" routerLinkActive="ativo">Materiais</a>
            <a routerLink="/admin/relatorios" routerLinkActive="ativo">Relatórios e certificados</a>
            <a routerLink="/admin/espacos" routerLinkActive="ativo">Espaços</a>
            <a routerLink="/admin/disponibilidade" routerLinkActive="ativo">Disponibilidade</a>
          }
        </nav>

        <div class="user-mini">
          <div class="avatar" aria-hidden="true">{{ iniciais() }}</div>
          <div class="user-info">
            <strong>{{ auth.usuario()?.nome }}</strong>
            <small>{{ auth.ehAdmin() ? 'Organizador' : 'Participante' }}</small>
          </div>
          <button type="button" class="btn ghost sm" (click)="sair()">Sair</button>
        </div>
      </aside>

      <main class="main" id="conteudo" tabindex="-1">
        <router-outlet />
      </main>
    </div>
  `,
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly menuAberto = signal(false);

  readonly iniciais = computed(() => {
    const partes = (this.auth.usuario()?.nome ?? '').trim().split(/\s+/).filter(Boolean);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  });

  sair(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
