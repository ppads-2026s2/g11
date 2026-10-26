import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { EspacosService } from '../../core/espacos.service';
import { EventosService } from '../../core/eventos.service';
import { Espaco, EventoRequest } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import {
  aplicarErrosDoServidor, deInputLocal, erroDoCampo, fimDepoisDoInicio, mensagemDeErro, paraInputLocal, unicos,
} from '../../core/util';

const CATEGORIAS_SUGERIDAS = ['Palestra', 'Oficina', 'Workshop', 'Seminário', 'Acadêmico'];

@Component({
  selector: 'app-evento-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page">
      <a class="voltar" routerLink="/admin/eventos">← Voltar para eventos</a>
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>{{ id() ? 'Editar evento' : 'Novo evento' }}</h1>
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
              <label for="titulo">Título</label>
              <input id="titulo" type="text" formControlName="titulo" maxlength="150"
                     [attr.aria-invalid]="!!erroCampo(form.controls.titulo)">
              @if (erroCampo(form.controls.titulo); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field span2">
              <label for="descricao">Descrição</label>
              <textarea id="descricao" rows="4" formControlName="descricao" maxlength="2000"></textarea>
              @if (erroCampo(form.controls.descricao); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="categoria">Categoria</label>
              <input id="categoria" type="text" formControlName="categoria" list="lista-categorias" maxlength="100"
                     [attr.aria-invalid]="!!erroCampo(form.controls.categoria)">
              <datalist id="lista-categorias">
                @for (c of categorias(); track c) { <option [value]="c"></option> }
              </datalist>
              @if (erroCampo(form.controls.categoria); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="espaco">Espaço</label>
              <select id="espaco" formControlName="espacoId" [attr.aria-invalid]="!!erroCampo(form.controls.espacoId)">
                <option [ngValue]="null" disabled>Selecione…</option>
                @for (e of opcoesEspaco(); track e.id) {
                  <option [ngValue]="e.id">{{ e.nome }}{{ e.ativo ? '' : ' (desativado)' }} — {{ e.capacidade }} lugares</option>
                }
              </select>
              @if (erroCampo(form.controls.espacoId); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="inicio">Início</label>
              <input id="inicio" type="datetime-local" formControlName="inicio"
                     [attr.aria-invalid]="!!erroCampo(form.controls.inicio)">
              @if (erroCampo(form.controls.inicio); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="fim">Término</label>
              <input id="fim" type="datetime-local" formControlName="fim"
                     [attr.aria-invalid]="!!erroCampo(form.controls.fim) || (form.hasError('fimAntesDoInicio') && form.controls.fim.touched)">
              @if (form.hasError('fimAntesDoInicio') && form.controls.fim.touched) {
                <small class="field-error">O término deve ser posterior ao início.</small>
              } @else if (erroCampo(form.controls.fim)) {
                <small class="field-error">{{ erroCampo(form.controls.fim) }}</small>
              }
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
              {{ salvando() ? 'Salvando…' : (id() ? 'Salvar alterações' : 'Criar evento') }}
            </button>
            <a class="btn ghost" routerLink="/admin/eventos">Cancelar</a>
          </div>
        </form>
      }
    </section>
  `,
})
export class EventoFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly eventosApi = inject(EventosService);
  private readonly espacosApi = inject(EspacosService);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;

  readonly id = signal<number | null>(null);
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erroCarga = signal<string | null>(null);
  readonly erroForm = signal<string | null>(null);

  readonly espacos = signal<Espaco[]>([]);
  readonly categorias = signal<string[]>(CATEGORIAS_SUGERIDAS);
  private readonly espacoSelecionado = signal<number | null>(null);

  readonly espacoInfo = computed(() => this.espacos().find(e => e.id === this.espacoSelecionado()) ?? null);
  /** Só espaços ativos (o backend recusa desativados); mantém o atual ao editar. */
  readonly opcoesEspaco = computed(() =>
    this.espacos().filter(e => e.ativo || e.id === this.espacoSelecionado()),
  );

  readonly form = this.fb.group(
    {
      titulo: ['', [Validators.required, Validators.maxLength(150)]],
      descricao: ['', Validators.maxLength(2000)],
      categoria: ['', [Validators.required, Validators.maxLength(100)]],
      inicio: ['', Validators.required],
      fim: ['', Validators.required],
      espacoId: [null as number | null, Validators.required],
      capacidade: [null as number | null, [Validators.required, Validators.min(1)]],
    },
    { validators: fimDepoisDoInicio },
  );

  constructor() {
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
      espacos: this.espacosApi.listar(),
      eventos: this.eventosApi.listar(),
      evento: id ? this.eventosApi.buscar(id) : of(null),
    }).subscribe({
      next: ({ espacos, eventos, evento }) => {
        this.espacos.set(espacos);
        this.categorias.set(unicos([...CATEGORIAS_SUGERIDAS, ...eventos.map(e => e.categoria)]));

        if (evento) {
          this.form.patchValue({
            titulo: evento.titulo,
            descricao: evento.descricao ?? '',
            categoria: evento.categoria,
            inicio: paraInputLocal(evento.inicio),
            fim: paraInputLocal(evento.fim),
            espacoId: evento.espacoId,
            capacidade: evento.capacidade,
          });
        } else {
          // Pré-preenchimento vindo da tela de disponibilidade.
          const qp = this.route.snapshot.queryParamMap;
          const espacoId = Number(qp.get('espacoId')) || null;
          const capacidade = Number(qp.get('capacidade')) || null;
          this.form.patchValue({
            inicio: qp.get('inicio') ?? '',
            fim: qp.get('fim') ?? '',
            espacoId,
            capacidade,
          });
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
    const dados: EventoRequest = {
      titulo: v.titulo.trim(),
      descricao: v.descricao.trim(),
      categoria: v.categoria.trim(),
      inicio: deInputLocal(v.inicio),
      fim: deInputLocal(v.fim),
      espacoId: v.espacoId!,
      capacidade: v.capacidade!,
    };

    const id = this.id();
    const requisicao = id ? this.eventosApi.atualizar(id, dados) : this.eventosApi.criar(dados);

    this.salvando.set(true);
    requisicao.subscribe({
      next: () => {
        this.toast.sucesso(id ? 'Evento atualizado.' : 'Evento criado.');
        this.router.navigate(['/admin/eventos']);
      },
      error: err => {
        this.salvando.set(false);
        // 400 -> erros por campo; 409 -> conflito de horário/capacidade/espaço
        if (!aplicarErrosDoServidor(this.form, err)) {
          this.erroForm.set(mensagemDeErro(err, 'Não foi possível salvar o evento.'));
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
