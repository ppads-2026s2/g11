import { ToastService } from '../../core/toast.service';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { erroDoCampo, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth">
      <section class="auth-card" aria-labelledby="titulo-login">
        <div class="brand brand-escuro">
          <div class="brand-mark" aria-hidden="true">AI</div>
          <div><strong>Auditório</strong><span>Inteligente · FCI</span></div>
        </div>

        <h1 id="titulo-login">Entrar</h1>
        <p class="muted">Acesse a programação de eventos acadêmicos da FCI.</p>

        @if (sessaoExpirada) {
          <div class="alert info" role="status">Sua sessão expirou. Entre novamente para continuar.</div>
        }
        @if (erro()) {
          <div class="alert erro" role="alert">{{ erro() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="entrar()" novalidate>
          <div class="field">
            <label for="email">E-mail</label>
            <input id="email" type="email" formControlName="email" autocomplete="email"
                   [attr.aria-invalid]="!!erroCampo(form.controls.email)">
            @if (erroCampo(form.controls.email); as msg) { <small class="field-error">{{ msg }}</small> }
          </div>

          <div class="field">
            <label for="senha">Senha</label>
            <input id="senha" type="password" formControlName="senha" autocomplete="current-password"
                   [attr.aria-invalid]="!!erroCampo(form.controls.senha)">
            @if (erroCampo(form.controls.senha); as msg) { <small class="field-error">{{ msg }}</small> }
          </div>

          <button class="btn primary full" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Entrando…' : 'Entrar' }}
          </button>
        </form>

        <p class="auth-alt">Ainda não tem conta? <a routerLink="/registrar">Cadastre-se</a></p>
      </section>
    </main>
  `,
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly erroCampo = erroDoCampo;
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly sessaoExpirada = this.route.snapshot.queryParamMap.has('sessaoExpirada');

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  entrar(): void {
    this.erro.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Preencha corretamente os campos destacados.');
      return;
    }
    this.carregando.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        const retorno = this.route.snapshot.queryParamMap.get('retorno');
        // só aceita caminhos internos (evita redirecionamento para outro site)
        const destino = retorno && retorno.startsWith('/') && !retorno.startsWith('//') ? retorno : '/eventos';
        this.router.navigateByUrl(destino);
      },
      error: err => {
        this.carregando.set(false);
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível entrar. Tente novamente.')));
      },
    });
  }
}
