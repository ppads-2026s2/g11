import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { EspacosService } from '../../core/espacos.service';
import { EventosService } from '../../core/eventos.service';
import { Espaco, Evento, SessaoRequest } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import {
  aplicarErrosDoServidor, deInputLocal, erroDoCampo, fimDepoisDoInicio, formatarPeriodo, mensagemDeErro, paraInputLocal,
} from '../../core/util';

@Component({
  selector: 'app-sessao-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <a class="voltar" routerLink="/admin/sessoes">← Voltar para sessões</a>
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>{{ id() ? 'Editar sessão' : 'Nova sessão' }}</h1>
        </div>
      </header>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando…</div>
      } @else if (erroCarga()) {
        <div class="alert erro" role="alert">{{ erroCarga() }}</div>
      } @else {
        @if (erroForm()) {
          <div class="alert erro" role="alert">{{ erroForm() }}</div>
        }

        <form class="card form-card" [formGroup]="form" (ngSubmit)="salvar()" novalidate>
          <div class="form-grid">
            <div class="field span2">
              <label for="evento">Evento</label>
              <select id="evento" formControlName="eventoId" [attr.aria-invalid]="!!erroCampo(form.controls.eventoId)">
                <option [ngValue]="null" disabled>Selecione…</option>
                @for (e of eventos(); track e.id) { <option [ngValue]="e.id">{{ e.titulo }}</option> }
              </select>
              @if (erroCampo(form.controls.eventoId); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field span2">
              <label for="titulo">Título</label>
              <input id="titulo" type="text" formControlName="titulo" maxlength="150" [attr.aria-invalid]="!!erroCampo(form.controls.titulo)">
              @if (erroCampo(form.controls.titulo); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field span2">
              <label for="descricao">Descrição</label>
              <textarea id="descricao" rows="3" formControlName="descricao" maxlength="2000"></textarea>
              @if (erroCampo(form.controls.descricao); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="inicio">Início</label>
              <input id="inicio" type="datetime-local" formControlName="inicio" [attr.min]="limites()?.min" [attr.max]="limites()?.max"
                     [attr.aria-invalid]="!!erroCampo(form.controls.inicio)">
              @if (erroCampo(form.controls.inicio); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="fim">Término</label>
              <input id="fim" type="datetime-local" formControlName="fim" [attr.min]="limites()?.min" [attr.max]="limites()?.max"
                     [attr.aria-invalid]="!!erroCampo(form.controls.fim) || (form.hasError('fimAntesDoInicio') && form.controls.fim.touched)">
              @if (form.hasError('fimAntesDoInicio') && form.controls.fim.touched) {
                <small class="field-error">O término deve ser posterior ao início.</small>
              } @else if (erroCampo(form.controls.fim)) {
                <small class="field-error">{{ erroCampo(form.controls.fim) }}</small>
              }
            </div>

            @if (evento(); as ev) {
              <p class="hint span2">A sessão deve ocorrer dentro do período do evento: {{ periodo(ev.inicio, ev.fim) }}.</p>
            }

            <div class="field">
              <label for="espaco">Espaço</label>
              <select id="espaco" formControlName="espacoId" aria-describedby="dica-espaco" [attr.aria-invalid]="!!erroCampo(form.controls.espacoId)">
                <option [ngValue]="null" disabled>Selecione…</option>
                @for (e of opcoesEspaco(); track e.id) {
                  <option [ngValue]="e.id">{{ e.nome }}{{ e.ativo ? '' : ' (desativado)' }} — {{ e.capacidade }} lugares</option>
                }
              </select>
              <small id="dica-espaco" class="hint">O espaço reservado pelo evento não pode ser usado por suas sessões.</small>
              @if (erroCampo(form.controls.espacoId); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="capacidade">Capacidade</label>
              <input id="capacidade" type="number" min="1" formControlName="capacidade" aria-describedby="dica-capacidade"
                     [attr.aria-invalid]="!!erroCampo(form.controls.capacidade)">
              <small id="dica-capacidade" class="hint">
                @if (espacoInfo(); as esp) { Máximo neste espaço: {{ esp.capacidade }} lugares. }
                @else { Selecione um espaço para ver o limite. }
              </small>
              @if (erroCampo(form.controls.capacidade); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn primary" [disabled]="salvando()">
              {{ salvando() ? 'Salvando…' : (id() ? 'Salvar alterações' : 'Criar sessão') }}
            </button>
            <a class="btn ghost" routerLink="/admin/sessoes">Cancelar</a>
          </div>
        </form>
      }
    </section>
  `,
})
export class SessaoFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessoesApi = inject(SessoesService);
  private readonly eventosApi = inject(EventosService);
  private readonly espacosApi = inject(EspacosService);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;
  readonly periodo = formatarPeriodo;

  readonly id = signal<number | null>(null);
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erroCarga = signal<string | null>(null);
  readonly erroForm = signal<string | null>(null);

  readonly eventos = signal<Evento[]>([]);
  readonly espacos = signal<Espaco[]>([]);
  private readonly eventoSelecionado = signal<number | null>(null);
  private readonly espacoSelecionado = signal<number | null>(null);

  readonly evento = computed(() => this.eventos().find(e => e.id === this.eventoSelecionado()) ?? null);
  readonly espacoInfo = computed(() => this.espacos().find(e => e.id === this.espacoSelecionado()) ?? null);
  readonly limites = computed(() => {
    const ev = this.evento();
    return ev ? { min: paraInputLocal(ev.inicio), max: paraInputLocal(ev.fim) } : null;
  });
  /** Ativos, exceto o espaço do próprio evento (o backend rejeita como conflito). */
  readonly opcoesEspaco = computed(() => {
    const doEvento = this.evento()?.espacoId;
    const atual = this.espacoSelecionado();
    return this.espacos().filter(e => (e.ativo || e.id === atual) && e.id !== doEvento);
  });

  readonly form = this.fb.group(
    {
      eventoId: [null as number | null, Validators.required],
      titulo: ['', [Validators.required, Validators.maxLength(150)]],
      descricao: ['', Validators.maxLength(2000)],
      inicio: ['', Validators.required],
      fim: ['', Validators.required],
      espacoId: [null as number | null, Validators.required],
      capacidade: [null as number | null, [Validators.required, Validators.min(1)]],
    },
    { validators: fimDepoisDoInicio },
  );

  constructor() {
    this.form.controls.eventoId.valueChanges.pipe(takeUntilDestroyed()).subscribe(id => {
      this.eventoSelecionado.set(id);
      const doEvento = this.eventos().find(e => e.id === id)?.espacoId;
      if (doEvento && this.form.controls.espacoId.value === doEvento) {
        this.form.controls.espacoId.setValue(null);
      }
    });
    this.form.controls.espacoId.valueChanges.pipe(takeUntilDestroyed()).subscribe(id => {
      this.espacoSelecionado.set(id);
      this.ajustarLimiteDeCapacidade();
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;
    this.id.set(id);

    forkJoin({
      eventos: this.eventosApi.listar(),
      espacos: this.espacosApi.listar(),
      sessao: id ? this.sessoesApi.buscar(id) : of(null),
    }).subscribe({
      next: ({ eventos, espacos, sessao }) => {
        this.eventos.set([...eventos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')));
        this.espacos.set(espacos);

        if (sessao) {
          this.form.patchValue({
            eventoId: sessao.eventoId,
            titulo: sessao.titulo,
            descricao: sessao.descricao ?? '',
            inicio: paraInputLocal(sessao.inicio),
            fim: paraInputLocal(sessao.fim),
            espacoId: sessao.espacoId,
            capacidade: sessao.capacidade,
          });
        } else {
          const eventoId = Number(this.route.snapshot.queryParamMap.get('eventoId')) || null;
          if (eventoId && eventos.some(e => e.id === eventoId)) {
            this.form.patchValue({ eventoId });
          }
        }
        this.ajustarLimiteDeCapacidade();
        this.carregando.set(false);
      },
      error: err => {
        this.erroCarga.set(mensagemDeErro(err, 'Não foi possível carregar o formulário.'));
        this.carregando.set(false);
      },
    });
  }

  salvar(): void {
    this.erroForm.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();

    const evento = this.evento();
    if (evento) {
      const ini = new Date(v.inicio).getTime();
      const fim = new Date(v.fim).getTime();
      if (ini < new Date(evento.inicio).getTime() || fim > new Date(evento.fim).getTime()) {
        this.erroForm.set('A sessão deve ocorrer dentro do período do evento.');
        return;
      }
    }

    const dados: SessaoRequest = {
      titulo: v.titulo.trim(),
      descricao: v.descricao.trim(),
      inicio: deInputLocal(v.inicio),
      fim: deInputLocal(v.fim),
      capacidade: v.capacidade!,
      eventoId: v.eventoId!,
      espacoId: v.espacoId!,
    };

    const id = this.id();
    const requisicao = id ? this.sessoesApi.atualizar(id, dados) : this.sessoesApi.criar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: () => {
        this.toast.sucesso(id ? 'Sessão atualizada.' : 'Sessão criada.');
        this.router.navigate(['/admin/sessoes']);
      },
      error: err => {
        this.salvando.set(false);
        if (!aplicarErrosDoServidor(this.form, err)) {
          this.erroForm.set(mensagemDeErro(err, 'Não foi possível salvar a sessão.'));
        }
      },
    });
  }

  private ajustarLimiteDeCapacidade(): void {
    const espaco = this.espacoInfo();
    const controle = this.form.controls.capacidade;
    controle.setValidators(
      espaco
        ? [Validators.required, Validators.min(1), Validators.max(espaco.capacidade)]
        : [Validators.required, Validators.min(1)],
    );
    controle.updateValueAndValidity();
  }
}
