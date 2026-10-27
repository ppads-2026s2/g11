import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EspacosService } from '../../core/espacos.service';
import { CampiService } from '../../core/campi.service';
import { Campus, Espaco, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import { ROTULO_TIPO_ESPACO, erroDoCampo, mensagemDeErro, sobrepoe } from '../../core/util';

interface Indisponivel {
  espaco: Espaco;
  motivo: string;
}

interface Resultado {
  livres: Espaco[];
  indisponiveis: Indisponivel[];
  inicio: string;
  fim: string;
  capacidade: number | null;
}

function horaFimDepoisDoInicio(grupo: AbstractControl): ValidationErrors | null {
  const ini = grupo.get('horaInicio')?.value as string;
  const fim = grupo.get('horaFim')?.value as string;
  return ini && fim && fim <= ini ? { horaInvalida: true } : null;
}

@Component({
  selector: 'app-disponibilidade',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Organização</span>
          <h1>Disponibilidade de espaços</h1>
          <p class="muted">Descubra quais salas, laboratórios e auditórios de cada campus estão livres em uma data e horário.</p>
        </div>
      </header>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando agenda…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else {
        <form class="card form-card" [formGroup]="form" (ngSubmit)="consultar()" novalidate>
          <div class="form-grid cinco">
            <div class="field">
              <label for="data">Data</label>
              <input id="data" type="date" formControlName="data" [attr.aria-invalid]="!!erroCampo(form.controls.data)">
              @if (erroCampo(form.controls.data); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="horaInicio">Início</label>
              <input id="horaInicio" type="time" formControlName="horaInicio" [attr.aria-invalid]="!!erroCampo(form.controls.horaInicio)">
              @if (erroCampo(form.controls.horaInicio); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="horaFim">Término</label>
              <input id="horaFim" type="time" formControlName="horaFim"
                     [attr.aria-invalid]="!!erroCampo(form.controls.horaFim) || (form.hasError('horaInvalida') && form.controls.horaFim.touched)">
              @if (form.hasError('horaInvalida') && form.controls.horaFim.touched) {
                <small class="field-error">O término deve ser posterior ao início.</small>
              } @else if (erroCampo(form.controls.horaFim)) {
                <small class="field-error">{{ erroCampo(form.controls.horaFim) }}</small>
              }
            </div>
            <div class="field">
              <label for="campus">Campus</label>
              <select id="campus" formControlName="campusId">
                <option [ngValue]="null">Todos os campi</option>
                @for (c of campi(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
              </select>
            </div>
            <div class="field">
              <label for="capacidade">Capacidade necessária <span class="muted">(opcional)</span></label>
              <input id="capacidade" type="number" min="1" formControlName="capacidade">
              @if (erroCampo(form.controls.capacidade); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn primary">Consultar</button>
          </div>
        </form>

        @if (resultado(); as r) {
          <div aria-live="polite">
            @if (r.livres.length === 0) {
              <div class="empty">
                <h2>Nenhum espaço disponível</h2>
                <p>Não há local disponível para os critérios informados.</p>
              </div>
            } @else {
              <h2 class="secao">{{ r.livres.length === 1 ? '1 espaço disponível' : r.livres.length + ' espaços disponíveis' }}</h2>
              <div class="place-grid">
                @for (e of r.livres; track e.id) {
                  <article class="card place">
                    <span class="category">{{ e.tipo ? rotuloTipo[e.tipo] : 'Espaço' }}</span>
                    <h3>{{ e.nome }}</h3>
                    <p class="muted">{{ e.campusNome ?? 'Sem campus' }}</p>
                    <p><strong>{{ e.capacidade }}</strong> <span class="muted">lugares</span></p>
                    <a class="btn sm primary" routerLink="/admin/sessoes/novo"
                       [queryParams]="{ espacoId: e.id, inicio: r.inicio, fim: r.fim, capacidade: r.capacidade }">
                      Criar sessão aqui
                    </a>
                  </article>
                }
              </div>
            }

            @if (r.indisponiveis.length > 0) {
              <details class="card indisponiveis">
                <summary>Espaços indisponíveis neste critério ({{ r.indisponiveis.length }})</summary>
                <ul>
                  @for (i of r.indisponiveis; track i.espaco.id) {
                    <li><strong>{{ i.espaco.nome }}</strong> ({{ i.espaco.campusNome ?? 'sem campus' }}) — {{ i.motivo }}</li>
                  }
                </ul>
              </details>
            }
          </div>
        }
      }
    </section>
  `,
})
export class DisponibilidadeComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly espacosApi = inject(EspacosService);
  private readonly campiApi = inject(CampiService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;
  readonly rotuloTipo = ROTULO_TIPO_ESPACO;
  readonly campi = signal<Campus[]>([]);

  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly resultado = signal<Resultado | null>(null);

  private espacos: Espaco[] = [];
  private sessoes: Sessao[] = [];

  readonly form = this.fb.group(
    {
      data: ['', Validators.required],
      horaInicio: ['', Validators.required],
      horaFim: ['', Validators.required],
      campusId: [null as number | null],
      capacidade: [null as number | null, Validators.min(1)],
    },
    { validators: horaFimDepoisDoInicio },
  );

  ngOnInit(): void {
    forkJoin({
      espacos: this.espacosApi.listar(),
      campi: this.campiApi.listar(),
      sessoes: this.sessoesApi.listar(),
    }).subscribe({
      next: r => {
        this.espacos = r.espacos;
        this.campi.set(r.campi);
        this.sessoes = r.sessoes;
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar a agenda dos espaços.')));
        this.carregando.set(false);
      },
    });
  }

  consultar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Informe a data e um horário de início e término válidos.');
      return;
    }
    const v = this.form.getRawValue();
    const inicio = `${v.data}T${v.horaInicio}`;
    const fim = `${v.data}T${v.horaFim}`;

    const livres: Espaco[] = [];
    const indisponiveis: Indisponivel[] = [];

    // Mesma regra do backend: intervalos se sobrepõem quando ini < fim && fim > ini.
    // Só sessões ocupam espaços (o evento não tem local próprio).
    for (const espaco of this.espacos.filter(e => e.ativo && (!v.campusId || e.campusId === v.campusId))) {
      if (v.capacidade && espaco.capacidade < v.capacidade) {
        indisponiveis.push({ espaco, motivo: `capacidade insuficiente (${espaco.capacidade} lugares)` });
        continue;
      }
      const sessao = this.sessoes.find(s => s.espacoId === espaco.id && sobrepoe(s.inicio, s.fim, inicio, fim));
      if (sessao) {
        indisponiveis.push({ espaco, motivo: `ocupado pela sessão “${sessao.titulo}” (${sessao.eventoTitulo})` });
        continue;
      }
      livres.push(espaco);
    }

    this.resultado.set({ livres, indisponiveis, inicio, fim, capacidade: v.capacidade });
  }
}
