import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CampiService } from '../../core/campi.service';
import { EspacosService } from '../../core/espacos.service';
import { Campus, Espaco, EspacoRequest, TipoEspaco } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { ROTULO_TIPO_ESPACO, TIPOS_ESPACO, aplicarErrosDoServidor, erroDoCampo, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-espacos-admin',
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Organização</span>
          <h1>Espaços</h1>
          <p class="muted">Campi e os auditórios, salas e laboratórios de cada um, usados nas sessões.</p>
        </div>
        <div class="actions">
          <button type="button" class="btn secondary" (click)="novoCampus()">Novo campus</button>
          <button type="button" class="btn primary" [disabled]="campi().length === 0" (click)="novo()">Novo espaço</button>
        </div>
      </header>

      @if (campusAberto()) {
        <form class="card form-card" [formGroup]="formCampus" (ngSubmit)="salvarCampus()" novalidate aria-labelledby="titulo-campus">
          <h2 id="titulo-campus">{{ campusEditando() ? 'Editar campus' : 'Novo campus' }}</h2>
          <div class="form-grid">
            <div class="field">
              <label for="campus-nome">Nome do campus</label>
              <input id="campus-nome" type="text" formControlName="nome" maxlength="150" placeholder="Ex.: Campus Higienópolis"
                     [attr.aria-invalid]="!!erroCampo(formCampus.controls.nome)">
              @if (erroCampo(formCampus.controls.nome); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="campus-endereco">Endereço <span class="muted">(opcional)</span></label>
              <input id="campus-endereco" type="text" formControlName="endereco" maxlength="200"
                     placeholder="Ex.: Rua da Consolação, 930 - São Paulo">
              @if (erroCampo(formCampus.controls.endereco); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn primary" [disabled]="salvando()">
              {{ salvando() ? 'Salvando…' : (campusEditando() ? 'Salvar campus' : 'Cadastrar campus') }}
            </button>
            <button type="button" class="btn ghost" (click)="campusAberto.set(false)">Cancelar</button>
          </div>
        </form>
      }

      @if (formAberto()) {
        <form class="card form-card" [formGroup]="form" (ngSubmit)="salvar()" novalidate aria-labelledby="titulo-form">
          <h2 id="titulo-form">{{ editando() ? 'Editar espaço' : 'Novo espaço' }}</h2>

          <div class="form-grid">
            <div class="field">
              <label for="campus">Campus</label>
              <select id="campus" formControlName="campusId" [attr.aria-invalid]="!!erroCampo(form.controls.campusId)">
                <option [ngValue]="null" disabled>Selecione o campus…</option>
                @for (c of campi(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
              </select>
              @if (erroCampo(form.controls.campusId); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="tipo">Tipo</label>
              <select id="tipo" formControlName="tipo" [attr.aria-invalid]="!!erroCampo(form.controls.tipo)">
                <option [ngValue]="null" disabled>Selecione o tipo…</option>
                @for (t of tipos; track t) { <option [ngValue]="t">{{ rotuloTipo[t] }}</option> }
              </select>
              @if (erroCampo(form.controls.tipo); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="nome">Nome / identificação</label>
              <input id="nome" type="text" formControlName="nome" maxlength="150" placeholder="Ex.: Sala 101 - Prédio 31"
                     [attr.aria-invalid]="!!erroCampo(form.controls.nome)">
              @if (erroCampo(form.controls.nome); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="capacidade">Capacidade</label>
              <input id="capacidade" type="number" min="1" formControlName="capacidade" [attr.aria-invalid]="!!erroCampo(form.controls.capacidade)">
              @if (erroCampo(form.controls.capacidade); as msg) { <small class="field-error">{{ msg }}</small> }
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
      } @else if (campi().length === 0) {
        <div class="empty">
          <h2>Cadastre o primeiro campus</h2>
          <p>Os espaços (salas, laboratórios e auditórios) pertencem a um campus.</p>
        </div>
      } @else {
        <div class="chips" role="group" aria-label="Filtrar por campus">
          <button type="button" class="chip" [class.ativo]="filtroCampus() === null" (click)="filtroCampus.set(null)">Todos</button>
          @for (c of campi(); track c.id) {
            <span class="chip-grupo">
              <button type="button" class="chip" [class.ativo]="filtroCampus() === c.id" (click)="filtroCampus.set(c.id)">
                {{ c.nome }} ({{ totalNoCampus(c.id) }})
              </button>
              <button type="button" class="chip-editar" [attr.aria-label]="'Editar ' + c.nome" (click)="editarCampus(c)">✎</button>
            </span>
          }
          @if (semCampus().length) {
            <button type="button" class="chip" [class.ativo]="filtroCampus() === 0" (click)="filtroCampus.set(0)">
              Sem campus ({{ semCampus().length }})
            </button>
          }
        </div>

        @if (semCampus().length) {
          <div class="alert info" role="note">
            {{ semCampus().length }} espaço(s) foram cadastrados antes da organização por campus. Edite-os para escolher o campus e o tipo.
          </div>
        }

        @if (filtrados().length === 0) {
          <div class="empty">
            <h2>Nenhum espaço neste campus</h2>
            <p>Use “Novo espaço” para cadastrar salas, laboratórios ou auditórios.</p>
          </div>
        } @else {
          <div class="card table-card">
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Lista de espaços</caption>
                <thead>
                  <tr>
                    <th scope="col">Espaço</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Campus</th>
                    <th scope="col" class="num">Capacidade</th>
                    <th scope="col">Situação</th>
                    <th scope="col"><span class="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (e of filtrados(); track e.id) {
                    <tr [class.inativo]="!e.ativo">
                      <td><strong>{{ e.nome }}</strong></td>
                      <td>{{ e.tipo ? rotuloTipo[e.tipo] : '—' }}</td>
                      <td>{{ e.campusNome ?? 'Sem campus' }}</td>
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
      }
    </section>
  `,
})
export class EspacosAdminComponent implements OnInit {
  private readonly api = inject(EspacosService);
  private readonly campiApi = inject(CampiService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;
  readonly tipos = TIPOS_ESPACO;
  readonly rotuloTipo = ROTULO_TIPO_ESPACO;

  readonly espacos = signal<Espaco[]>([]);
  readonly campi = signal<Campus[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly salvando = signal(false);
  /** null = todos; 0 = espaços antigos sem campus. */
  readonly filtroCampus = signal<number | null>(null);

  readonly formAberto = signal(false);
  readonly editando = signal<Espaco | null>(null);
  readonly campusAberto = signal(false);
  readonly campusEditando = signal<Campus | null>(null);

  readonly semCampus = computed(() => this.espacos().filter(e => !e.campusId));
  readonly filtrados = computed(() => {
    const filtro = this.filtroCampus();
    if (filtro === null) return this.espacos();
    if (filtro === 0) return this.semCampus();
    return this.espacos().filter(e => e.campusId === filtro);
  });

  readonly form = this.fb.group({
    campusId: [null as number | null, Validators.required],
    tipo: [null as TipoEspaco | null, Validators.required],
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    capacidade: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  readonly formCampus = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    endereco: ['', Validators.maxLength(200)],
  });

  ngOnInit(): void {
    this.carregar();
  }

  totalNoCampus(campusId: number): number {
    return this.espacos().filter(e => e.campusId === campusId).length;
  }

  novo(): void {
    this.campusAberto.set(false);
    this.editando.set(null);
    const filtro = this.filtroCampus();
    this.form.reset({ campusId: filtro && filtro > 0 ? filtro : null });
    this.formAberto.set(true);
  }

  editar(espaco: Espaco): void {
    this.campusAberto.set(false);
    this.editando.set(espaco);
    this.form.reset({
      campusId: espaco.campusId,
      tipo: espaco.tipo,
      nome: espaco.nome,
      capacidade: espaco.capacidade,
    });
    this.formAberto.set(true);
  }

  cancelar(): void {
    this.formAberto.set(false);
    this.editando.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Preencha os campos destacados: campus, tipo, nome e capacidade.');
      return;
    }
    const v = this.form.getRawValue();
    const dados: EspacoRequest = {
      nome: v.nome.trim(),
      capacidade: v.capacidade!,
      tipo: v.tipo!,
      campusId: v.campusId!,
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
        aplicarErrosDoServidor(this.form, err);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível salvar o espaço.'));
      },
    });
  }

  novoCampus(): void {
    this.formAberto.set(false);
    this.campusEditando.set(null);
    this.formCampus.reset();
    this.campusAberto.set(true);
  }

  editarCampus(campus: Campus): void {
    this.formAberto.set(false);
    this.campusEditando.set(campus);
    this.formCampus.reset({ nome: campus.nome, endereco: campus.endereco ?? '' });
    this.campusAberto.set(true);
  }

  salvarCampus(): void {
    if (this.formCampus.invalid) {
      this.formCampus.markAllAsTouched();
      this.toast.erro('Informe o nome do campus.');
      return;
    }
    const v = this.formCampus.getRawValue();
    const dados = { nome: v.nome.trim(), endereco: v.endereco.trim() };
    const atual = this.campusEditando();
    const requisicao = atual ? this.campiApi.atualizar(atual.id, dados) : this.campiApi.criar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: campus => {
        this.salvando.set(false);
        this.toast.sucesso(atual ? 'Campus atualizado.' : 'Campus cadastrado.');
        this.campusAberto.set(false);
        this.filtroCampus.set(campus.id);
        this.carregar();
      },
      error: err => {
        this.salvando.set(false);
        aplicarErrosDoServidor(this.formCampus, err);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível salvar o campus.'));
      },
    });
  }

  desativar(espaco: Espaco): void {
    const aviso = `Desativar “${espaco.nome}”? Ele deixará de aparecer como opção para novas sessões.`;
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
    forkJoin({ espacos: this.api.listar(), campi: this.campiApi.listar() }).subscribe({
      next: r => {
        this.espacos.set([...r.espacos].sort((a, b) =>
          (a.campusNome ?? '').localeCompare(b.campusNome ?? '', 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR')));
        this.campi.set(r.campi);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar os espaços.')));
        this.carregando.set(false);
      },
    });
  }
}
