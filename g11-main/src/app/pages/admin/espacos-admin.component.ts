import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EspacosService } from '../../core/espacos.service';
import { Espaco, EspacoRequest } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { aplicarErrosDoServidor, erroDoCampo, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-espacos-admin',
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>Espaços</h1>
          <p class="muted">Auditórios, salas e laboratórios usados nos eventos.</p>
        </div>
        <div class="actions">
          <button type="button" class="btn primary" (click)="novo()">Novo espaço</button>
        </div>
      </header>

      @if (formAberto()) {
        <form class="card form-card" [formGroup]="form" (ngSubmit)="salvar()" novalidate aria-labelledby="titulo-form">
          <h2 id="titulo-form">{{ editando() ? 'Editar espaço' : 'Novo espaço' }}</h2>

          @if (erroForm()) {
            <div class="alert erro" role="alert">{{ erroForm() }}</div>
          }

          <div class="form-grid">
            <div class="field">
              <label for="nome">Nome</label>
              <input id="nome" type="text" formControlName="nome" maxlength="150" [attr.aria-invalid]="!!erroCampo(form.controls.nome)">
              @if (erroCampo(form.controls.nome); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="capacidade">Capacidade</label>
              <input id="capacidade" type="number" min="1" formControlName="capacidade" [attr.aria-invalid]="!!erroCampo(form.controls.capacidade)">
              @if (erroCampo(form.controls.capacidade); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field span2">
              <label for="localizacao">Localização</label>
              <input id="localizacao" type="text" formControlName="localizacao" maxlength="200"
                     placeholder="Ex.: Bloco A - 1º andar" [attr.aria-invalid]="!!erroCampo(form.controls.localizacao)">
              @if (erroCampo(form.controls.localizacao); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn primary" [disabled]="salvando()">
              {{ salvando() ? 'Salvando…' : (editando() ? 'Salvar alterações' : 'Cadastrar espaço') }}
            </button>
            <button type="button" class="btn ghost" (click)="cancelar()">Cancelar</button>
          </div>
        </form>
      }

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando espaços…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else if (espacos().length === 0) {
        <div class="empty">
          <h2>Nenhum espaço cadastrado</h2>
          <p>Cadastre um auditório ou sala para poder criar eventos.</p>
        </div>
      } @else {
        <div class="card table-card">
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Lista de espaços</caption>
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">Localização</th>
                  <th scope="col" class="num">Capacidade</th>
                  <th scope="col">Situação</th>
                  <th scope="col"><span class="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                @for (e of espacos(); track e.id) {
                  <tr [class.inativo]="!e.ativo">
                    <td><strong>{{ e.nome }}</strong></td>
                    <td>{{ e.localizacao }}</td>
                    <td class="num">{{ e.capacidade }}</td>
                    <td><span [class]="'badge ' + (e.ativo ? 'ativo' : 'inativo')">{{ e.ativo ? 'Ativo' : 'Desativado' }}</span></td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="btn sm secondary" [attr.aria-label]="'Editar ' + e.nome" (click)="editar(e)">Editar</button>
                        @if (e.ativo) {
                          <button type="button" class="btn sm danger" [attr.aria-label]="'Desativar ' + e.nome" (click)="desativar(e)">Desativar</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </section>
  `,
})
export class EspacosAdminComponent implements OnInit {
  private readonly api = inject(EspacosService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;

  readonly espacos = signal<Espaco[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly formAberto = signal(false);
  readonly editando = signal<Espaco | null>(null);
  readonly salvando = signal(false);
  readonly erroForm = signal<string | null>(null);

  readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    capacidade: [null as number | null, [Validators.required, Validators.min(1)]],
    localizacao: ['', [Validators.required, Validators.maxLength(200)]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  novo(): void {
    this.editando.set(null);
    this.erroForm.set(null);
    this.form.reset();
    this.formAberto.set(true);
  }

  editar(espaco: Espaco): void {
    this.editando.set(espaco);
    this.erroForm.set(null);
    this.form.reset({ nome: espaco.nome, capacidade: espaco.capacidade, localizacao: espaco.localizacao });
    this.formAberto.set(true);
  }

  cancelar(): void {
    this.formAberto.set(false);
    this.editando.set(null);
  }

  salvar(): void {
    this.erroForm.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const dados: EspacoRequest = {
      nome: v.nome.trim(),
      capacidade: v.capacidade!,
      localizacao: v.localizacao.trim(),
    };
    const atual = this.editando();
    const requisicao = atual ? this.api.atualizar(atual.id, dados) : this.api.criar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: () => {
        this.salvando.set(false);
        this.toast.sucesso(atual ? 'Espaço atualizado.' : 'Espaço cadastrado.');
        this.cancelar();
        this.carregar();
      },
      error: err => {
        this.salvando.set(false);
        if (!aplicarErrosDoServidor(this.form, err)) {
          this.erroForm.set(mensagemDeErro(err, 'Não foi possível salvar o espaço.'));
        }
      },
    });
  }

  desativar(espaco: Espaco): void {
    const aviso = `Desativar “${espaco.nome}”? Ele deixará de aparecer como opção para novos eventos e sessões.`;
    if (!confirm(aviso)) return;

    this.api.desativar(espaco.id).subscribe({
      next: () => {
        this.toast.sucesso('Espaço desativado.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível desativar o espaço.')),
    });
  }

  private carregar(): void {
    this.api.listar().subscribe({
      next: lista => {
        this.espacos.set([...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')));
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(mensagemDeErro(err, 'Não foi possível carregar os espaços.'));
        this.carregando.set(false);
      },
    });
  }
}
