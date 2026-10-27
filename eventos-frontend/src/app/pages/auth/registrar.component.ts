import { ToastService } from '../../core/toast.service';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { aplicarErrosDoServidor, erroDoCampo, mensagemDeErro } from '../../core/util';

function senhasIguais(grupo: AbstractControl): ValidationErrors | null {
  const senha = grupo.get('senha')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return confirmar && senha !== confirmar ? { senhasDiferentes: true } : null;
}

@Component({
  selector: 'app-registrar',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth">
      <section class="auth-card" aria-labelledby="titulo-registrar">
        <div class="brand brand-escuro">
          <div class="brand-mark" aria-hidden="true">AI</div>
          <div><strong>Auditório</strong><span>Inteligente · FCI</span></div>
        </div>

        <h1 id="titulo-registrar">Criar conta</h1>
        <p class="muted">Cadastre-se para acompanhar os eventos da FCI.</p>

        @if (erro()) {
          <div class="alert erro" role="alert">{{ erro() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="registrar()" novalidate>
          <div class="field">
            <label for="nome">Nome completo</label>
            <input id="nome" type="text" formControlName="nome" autocomplete="name"
                   [attr.aria-invalid]="!!erroCampo(form.controls.nome)">
            @if (erroCampo(form.controls.nome); as msg) { <small class="field-error">{{ msg }}</small> }
          </div>

          <div class="field">
            <label for="email">E-mail</label>
            <input id="email" type="email" formControlName="email" autocomplete="email"
                   [attr.aria-invalid]="!!erroCampo(form.controls.email)">
            @if (erroCampo(form.controls.email); as msg) { <small class="field-error">{{ msg }}</small> }
          </div>

          <div class="field">
            <label for="senha">Senha</label>
            <input id="senha" type="password" formControlName="senha" autocomplete="new-password"
                   aria-describedby="dica-senha" [attr.aria-invalid]="!!erroCampo(form.controls.senha)">
            <small id="dica-senha" class="hint">Mínimo de 6 caracteres.</small>
            @if (erroCampo(form.controls.senha); as msg) { <small class="field-error">{{ msg }}</small> }
          </div>

          <div class="field">
            <label for="confirmar">Confirmar senha</label>
            <input id="confirmar" type="password" formControlName="confirmar" autocomplete="new-password"
                   [attr.aria-invalid]="form.hasError('senhasDiferentes') && form.controls.confirmar.touched">
            @if (form.hasError('senhasDiferentes') && form.controls.confirmar.touched) {
              <small class="field-error">As senhas não coincidem.</small>
            } @else if (erroCampo(form.controls.confirmar)) {
              <small class="field-error">{{ erroCampo(form.controls.confirmar) }}</small>
            }
          </div>

          <button class="btn primary full" type="submit" [disabled]="carregando()">
            {{ carregando() ? 'Cadastrando…' : 'Criar conta' }}
          </button>
        </form>

        <p class="auth-alt">Já tem conta? <a routerLink="/login">Entrar</a></p>
      </section>
    </main>
  `,
})
export class RegistrarComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly erroCampo = erroDoCampo;
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = this.fb.group(
    {
      nome: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', Validators.required],
    },
    { validators: senhasIguais },
  );

  registrar(): void {
    this.erro.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Preencha corretamente os campos destacados.');
      return;
    }
    const { nome, email, senha } = this.form.getRawValue();
    this.carregando.set(true);
    this.auth.registrar({ nome: nome.trim(), email: email.trim(), senha }).subscribe({
      next: () => this.router.navigateByUrl('/eventos'),
      error: err => {
        this.carregando.set(false);
        aplicarErrosDoServidor(this.form, err);
          this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível criar a conta.')));
      },
    });
  }
}
