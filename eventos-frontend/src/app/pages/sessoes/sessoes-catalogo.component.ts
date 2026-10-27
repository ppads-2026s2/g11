import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventosService } from '../../core/eventos.service';
import { InscricoesService } from '../../core/inscricoes.service';
import { Evento, Inscricao, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import { formatarPeriodo, inscricaoAtiva, localDaSessao, mensagemDeErro, normalizar, unicos } from '../../core/util';
import { InscricaoAcaoComponent } from '../../shared/inscricao-acao.component';

@Component({
  selector: 'app-sessoes-catalogo',
  imports: [RouterLink, DatePipe, InscricaoAcaoComponent],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Programação FCI</span>
          <h1>Sessões</h1>
          <p class="muted">Todas as palestras e atividades. Inscreva-se direto por aqui.</p>
        </div>
      </header>

      <div class="card filters" role="search">
        <div class="field grow">
          <label for="busca">Buscar</label>
          <input id="busca" type="search" placeholder="Sessão, evento, sala ou campus"
                 [value]="busca()" (input)="busca.set($any($event.target).value)">
        </div>

        <div class="field">
          <label for="evento">Evento</label>
          <select id="evento" (change)="evento.set(+$any($event.target).value || null)">
            <option value="">Todos</option>
            @for (e of eventos(); track e.id) {
              <option [value]="e.id">{{ e.titulo }}</option>
            }
          </select>
        </div>

        <div class="field">
          <label for="campus">Campus</label>
          <select id="campus" (change)="campus.set($any($event.target).value)">
            <option value="">Todos</option>
            @for (c of campi(); track c) { <option [value]="c">{{ c }}</option> }
          </select>
        </div>

        <div class="field">
          <label for="data">Data</label>
          <div class="row">
            <input id="data" type="date" [value]="data()" (change)="data.set($any($event.target).value)">
            @if (data()) {
              <button type="button" class="btn ghost sm" (click)="data.set('')">Limpar</button>
            }
          </div>
        </div>

        <label class="check">
          <input type="checkbox" [checked]="somenteComVagas()" (change)="somenteComVagas.set($any($event.target).checked)">
          Somente com vagas
        </label>
        <label class="check">
          <input type="checkbox" [checked]="incluirEncerradas()" (change)="incluirEncerradas.set($any($event.target).checked)">
          Incluir encerradas
        </label>
      </div>

      <div class="chips" role="group" aria-label="Filtrar por categoria">
        @for (c of categorias(); track c) {
          <button type="button" class="chip" [class.ativo]="categoria() === c"
                  [attr.aria-pressed]="categoria() === c" (click)="categoria.set(c)">{{ c }}</button>
        }
      </div>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando sessões…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">
          <span>{{ erro() }}</span>
          <button type="button" class="btn sm" (click)="carregar()">Tentar novamente</button>
        </div>
      } @else if (filtradas().length === 0) {
        <div class="empty">
          <h2>Nenhuma sessão encontrada</h2>
          <p>Ajuste os filtros para ver outras sessões.</p>
        </div>
      } @else {
        <p class="muted contagem" aria-live="polite">
          {{ filtradas().length === 1 ? '1 sessão' : filtradas().length + ' sessões' }}
        </p>
        <div class="event-grid">
          @for (s of filtradas(); track s.id) {
            <article class="event-card">
              <div class="date-box" aria-hidden="true">
                <strong>{{ s.inicio | date: 'dd' }}</strong>
                <span>{{ s.inicio | date: 'MMM' }}</span>
              </div>
              <div class="event-main">
                <div class="card-top">
                  <span class="category">{{ categoriaDe(s) }}</span>
                </div>
                <h2>{{ s.titulo }}</h2>
                <ul class="event-meta">
                  <li><a [routerLink]="['/eventos', s.eventoId]">{{ s.eventoTitulo }}</a></li>
                  <li>{{ periodo(s.inicio, s.fim) }}</li>
                  <li>{{ local(s) }}</li>
                </ul>
                <app-inscricao-acao [sessao]="s" [inscricao]="minhas().get(s.id) ?? null" (alterado)="carregar(false)" />
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
})
export class SessoesCatalogoComponent implements OnInit {
  private readonly sessoesApi = inject(SessoesService);
  private readonly eventosApi = inject(EventosService);
  private readonly inscricoesApi = inject(InscricoesService);

  readonly periodo = formatarPeriodo;
  readonly local = localDaSessao;
  private readonly toast = inject(ToastService);

  readonly sessoes = signal<Sessao[]>([]);
  readonly eventos = signal<Evento[]>([]);
  readonly minhas = signal<Map<number, Inscricao>>(new Map());
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly busca = signal('');
  readonly categoria = signal('Todas');
  readonly evento = signal<number | null>(null);
  readonly data = signal('');
  readonly campus = signal('');
  readonly somenteComVagas = signal(false);
  readonly incluirEncerradas = signal(false);

  private readonly eventoPorId = computed(() => new Map(this.eventos().map(e => [e.id, e])));
  readonly campi = computed(() => unicos(this.sessoes().map(s => s.campusNome ?? '')));
  readonly categorias = computed(() => ['Todas', ...unicos(this.eventos().map(e => e.categoria))]);

  readonly filtradas = computed(() => {
    const termo = normalizar(this.busca());
    const categoria = this.categoria();
    const evento = this.evento();
    const data = this.data();
    const campus = this.campus();
    const agora = Date.now();

    return this.sessoes()
      .filter(s => {
        if (evento && s.eventoId !== evento) return false;
        if (categoria !== 'Todas' && this.categoriaDe(s) !== categoria) return false;
        if (data && s.inicio.slice(0, 10) !== data) return false;
        if (campus && s.campusNome !== campus) return false;
        if (termo && !normalizar(`${s.titulo} ${s.descricao ?? ''} ${s.eventoTitulo} ${s.espacoNome} ${s.campusNome ?? ''}`).includes(termo)) return false;
        if (this.somenteComVagas() && s.vagasDisponiveis <= 0) return false;
        return this.incluirEncerradas() || new Date(s.inicio).getTime() > agora;
      })
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  });

  ngOnInit(): void {
    this.carregar();
  }

  categoriaDe(s: Sessao): string {
    return this.eventoPorId().get(s.eventoId)?.categoria ?? '';
  }

  /** `mostrarCarregando = false` atualiza vagas sem piscar a tela (após inscrever/cancelar). */
  carregar(mostrarCarregando = true): void {
    if (mostrarCarregando) this.carregando.set(true);
    this.erro.set(null);
    forkJoin({
      sessoes: this.sessoesApi.listar(),
      eventos: this.eventosApi.listar(),
      minhas: this.inscricoesApi.minhas(),
    }).subscribe({
      next: r => {
        this.sessoes.set(r.sessoes);
        this.eventos.set([...r.eventos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')));
        this.minhas.set(new Map(r.minhas.filter(inscricaoAtiva).map(i => [i.sessaoId, i])));
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar as sessões.')));
        this.carregando.set(false);
      },
    });
  }
}
