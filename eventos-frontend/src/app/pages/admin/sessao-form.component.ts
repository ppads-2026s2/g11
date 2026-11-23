import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { EspacosService } from '../../core/espacos.service';
import { EventosService } from '../../core/eventos.service';
import { CampiService } from '../../core/campi.service';
import { Campus, Espaco, Evento, SessaoRequest } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import {
  ROTULO_TIPO_ESPACO, aplicarErrosDoServidor, deInputLocal, erroDoCampo, fimDepoisDoInicio, formatarPeriodo, mensagemDeErro,
  paraInputLocal,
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
              <label for="campus">Campus</label>
              <select id="campus" formControlName="campusId" [attr.aria-invalid]="!!erroCampo(form.controls.campusId)">
                <option [ngValue]="null" disabled>Selecione o campus…</option>
                @for (c of campi(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
                @if (temEspacoSemCampus()) { <option [ngValue]="0">Sem campus (cadastro antigo)</option> }
              </select>
              @if (erroCampo(form.controls.campusId); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field">
              <label for="espaco">Sala, laboratório ou auditório</label>
              <select id="espaco" formControlName="espacoId" aria-describedby="dica-espaco" [attr.aria-invalid]="!!erroCampo(form.controls.espacoId)">
                <option [ngValue]="null" disabled>{{ form.controls.campusId.value === null ? 'Escolha o campus primeiro' : 'Selecione…' }}</option>
                @for (e of opcoesEspaco(); track e.id) {
                  <option [ngValue]="e.id">{{ e.tipo ? rotuloTipo[e.tipo] + ' · ' : '' }}{{ e.nome }}{{ e.ativo ? '' : ' (desativado)' }} — {{ e.capacidade }} lugares</option>
                }
              </select>
              @if (form.controls.campusId.value !== null && opcoesEspaco().length === 0) {
                <small id="dica-espaco" class="hint">Nenhum espaço ativo neste campus. Cadastre em Organização → Espaços.</small>
              }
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

            <div class="field span2">
              <label for="transmissao">Transmissão na TV Mackenzie (YouTube) <span class="muted">(opcional)</span></label>
              <input id="transmissao" type="url" formControlName="transmissaoUrl" maxlength="500"
                     placeholder="https://www.youtube.com/watch?v=…" [attr.aria-invalid]="!!erroCampo(form.controls.transmissaoUrl)">
              @if (erroCampo(form.controls.transmissaoUrl); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>

            <div class="field span2">
              <label for="codigoEad">Código de validação EaD <span class="muted">(opcional)</span></label>
              <div class="row">
                <input id="codigoEad" type="text" formControlName="codigoEad" maxlength="20" aria-describedby="dica-ead"
                       placeholder="Ex.: TECH24" [attr.aria-invalid]="!!erroCampo(form.controls.codigoEad)">
                <button type="button" class="btn sm secondary" (click)="gerarCodigo()">Gerar código</button>
              </div>
              <small id="dica-ead" class="hint">
                Exiba este código durante a transmissão. Alunos EaD o informam no site para validar a participação
                (do início da sessão até 24 h após o término). Deixe em branco para não aceitar participação EaD.
              </small>
              @if (erroCampo(form.controls.codigoEad); as msg) { <small class="field-error">{{ msg }}</small> }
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
  private readonly campiApi = inject(CampiService);
  private readonly toast = inject(ToastService);

  readonly erroCampo = erroDoCampo;
  readonly periodo = formatarPeriodo;
  readonly rotuloTipo = ROTULO_TIPO_ESPACO;

  readonly id = signal<number | null>(null);
  readonly carregando = signal(true);
  readonly salvando = signal(false);
  readonly erroCarga = signal<string | null>(null);
  readonly erroForm = signal<string | null>(null);

  readonly eventos = signal<Evento[]>([]);
  readonly espacos = signal<Espaco[]>([]);
  readonly campi = signal<Campus[]>([]);
  private readonly campusSelecionado = signal<number | null>(null);
  private readonly eventoSelecionado = signal<number | null>(null);
  private readonly espacoSelecionado = signal<number | null>(null);

  readonly evento = computed(() => this.eventos().find(e => e.id === this.eventoSelecionado()) ?? null);
  readonly espacoInfo = computed(() => this.espacos().find(e => e.id === this.espacoSelecionado()) ?? null);
  readonly limites = computed(() => {
    const ev = this.evento();
    return ev ? { min: paraInputLocal(ev.inicio), max: paraInputLocal(ev.fim) } : null;
  });
  readonly temEspacoSemCampus = computed(() => this.espacos().some(e => !e.campusId && e.ativo));
  /** Espaços ativos do campus escolhido (0 = cadastros antigos sem campus); mantém o atual ao editar. */
  readonly opcoesEspaco = computed(() => {
    const campus = this.campusSelecionado();
    if (campus === null) return [];
    const atual = this.espacoSelecionado();
    return this.espacos()
      .filter(e => (campus === 0 ? !e.campusId : e.campusId === campus) && (e.ativo || e.id === atual))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  });

  readonly form = this.fb.group(
    {
      eventoId: [null as number | null, Validators.required],
      titulo: ['', [Validators.required, Validators.maxLength(150)]],
      descricao: ['', Validators.maxLength(2000)],
      inicio: ['', Validators.required],
      fim: ['', Validators.required],
      campusId: [null as number | null, Validators.required],
      espacoId: [null as number | null, Validators.required],
      capacidade: [null as number | null, [Validators.required, Validators.min(1)]],
      transmissaoUrl: ['', [Validators.maxLength(500), Validators.pattern(/^$|^https?:\/\/\S+$/)]],
      codigoEad: ['', [Validators.pattern(/^$|^[A-Za-z0-9]{4,20}$/)]],
    },
    { validators: fimDepoisDoInicio },
  );

  constructor() {
    this.form.controls.eventoId.valueChanges.pipe(takeUntilDestroyed()).subscribe(id => {
      this.eventoSelecionado.set(id);
    });
    this.form.controls.campusId.valueChanges.pipe(takeUntilDestroyed()).subscribe(id => {
      this.campusSelecionado.set(id);
      // Ao trocar de campus, o espaço escolhido precisa pertencer a ele
      const espaco = this.espacos().find(e => e.id === this.form.controls.espacoId.value);
      if (espaco && (espaco.campusId ?? 0) !== id) this.form.controls.espacoId.setValue(null);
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
      campi: this.campiApi.listar(),
      sessao: id ? this.sessoesApi.buscar(id) : of(null),
    }).subscribe({
      next: ({ eventos, espacos, campi, sessao }) => {
        this.eventos.set([...eventos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')));
        this.espacos.set(espacos);
        this.campi.set(campi);

        if (sessao) {
          this.form.patchValue({
            eventoId: sessao.eventoId,
            titulo: sessao.titulo,
            descricao: sessao.descricao ?? '',
            inicio: paraInputLocal(sessao.inicio),
            fim: paraInputLocal(sessao.fim),
            campusId: sessao.campusId ?? 0,
            espacoId: sessao.espacoId,
            capacidade: sessao.capacidade,
            transmissaoUrl: sessao.transmissaoUrl ?? '',
          });
          if (sessao.eadHabilitado) {
            this.sessoesApi.codigoEad(sessao.id).subscribe(r => this.form.patchValue({ codigoEad: r.codigo ?? '' }));
          }
        } else {
          // Pré-preenchimento vindo do evento ou da tela de disponibilidade
          const qp = this.route.snapshot.queryParamMap;
          const eventoId = Number(qp.get('eventoId')) || null;
          if (eventoId && eventos.some(e => e.id === eventoId)) {
            this.form.patchValue({ eventoId });
          }
          const espaco = espacos.find(e => e.id === Number(qp.get('espacoId')));
          if (espaco) {
            this.form.patchValue({ campusId: espaco.campusId ?? 0, espacoId: espaco.id });
          }
          this.form.patchValue({
            inicio: qp.get('inicio') ?? '',
            fim: qp.get('fim') ?? '',
            capacidade: Number(qp.get('capacidade')) || null,
          });
        }
        this.ajustarLimiteDeCapacidade();
        this.carregando.set(false);
      },
      error: err => {
        this.erroCarga.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar o formulário.')));
        this.carregando.set(false);
      },
    });
  }

  salvar(): void {
    this.erroForm.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Preencha corretamente os campos destacados.');
      return;
    }
    const v = this.form.getRawValue();

    const evento = this.evento();
    if (evento) {
      const ini = new Date(v.inicio).getTime();
      const fim = new Date(v.fim).getTime();
      if (ini < new Date(evento.inicio).getTime() || fim > new Date(evento.fim).getTime()) {
        this.erroForm.set(this.toast.erro(`A sessão deve ocorrer dentro do período do evento (${this.periodo(evento.inicio, evento.fim)}).`));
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
      transmissaoUrl: v.transmissaoUrl.trim(),
      codigoEad: v.codigoEad.trim().toUpperCase(),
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
        aplicarErrosDoServidor(this.form, err);
          this.erroForm.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível salvar a sessão.')));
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

  /** Código curto, fácil de ler na tela da transmissão (sem 0/O e 1/I). */
  gerarCodigo(): void {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const codigo = Array.from(crypto.getRandomValues(new Uint32Array(6)), n => letras[n % letras.length]).join('');
    this.form.patchValue({ codigoEad: codigo });
  }
}
