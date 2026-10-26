import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { EspacosService } from '../../core/espacos.service';
import { EventosService } from '../../core/eventos.service';
import { Espaco, Evento, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { InscricoesService } from '../../core/inscricoes.service';
import { ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-evento-detalhe',
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page">
      <a class="voltar" routerLink="/eventos">← Voltar para eventos</a>

      @if (avisoInscricao()) { <div class="alert" role="status">{{ avisoInscricao() }}</div> }
      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando evento…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else {
        @if (evento(); as e) {
        <article class="detail">
          <header class="cover">
            <div class="cover-tags">
              <span class="pill">{{ e.categoria }}</span>
              <span [class]="'badge claro ' + estado(e)">{{ rotulo[estado(e)] }}</span>
            </div>
            <h1>{{ e.titulo }}</h1>
            @if (e.descricao) { <p>{{ e.descricao }}</p> }
          </header>

          <div class="detail-body">
            <div>
              <h2>Informações</h2>
              <dl class="info-grid">
                <div class="info"><dt>Período</dt><dd>{{ periodo(e.inicio, e.fim) }}</dd></div>
                <div class="info"><dt>Local</dt><dd>{{ e.espacoNome }}</dd></div>
                @if (espaco(); as esp) {
                  <div class="info"><dt>Localização</dt><dd>{{ esp.localizacao }}</dd></div>
                }
                <div class="info"><dt>Capacidade</dt><dd>{{ e.capacidade }} lugares</dd></div>
              </dl>

              <h2>Programação</h2>
              @if (dias().length === 0) {
                <p class="muted">Este evento não possui sessões cadastradas.</p>
              } @else {
                @for (d of dias(); track d.dia) {
                  <section class="dia">
                    <h3>{{ d.dia | date: 'EEEE, dd/MM/yyyy' }}</h3>
                    <ul class="sessoes">
                      @for (s of d.itens; track s.id) {
                        <li class="sessao">
                          <time class="hora">{{ s.inicio | date: 'HH:mm' }} – {{ s.fim | date: 'HH:mm' }}</time>
                          <div>
                            <strong>{{ s.titulo }}</strong>
                            @if (s.descricao) { <p class="muted">{{ s.descricao }}</p> }
                            <small class="muted">{{ s.espacoNome }} · {{ s.capacidade }} lugares</small>
                            <div class="form-actions"><button type="button" class="btn primary sm" (click)="inscrever(s.id)">Reservar vaga</button></div>
                          </div>
                        </li>
                      }
                    </ul>
                  </section>
                }
              }
            </div>

            @if (auth.ehAdmin()) {
              <aside class="card side">
                <span class="eyebrow">Administração</span>
                <a class="btn primary full" [routerLink]="['/admin/eventos', e.id, 'editar']">Editar evento</a>
                <a class="btn secondary full" routerLink="/admin/sessoes/novo" [queryParams]="{ eventoId: e.id }">Adicionar sessão</a>
              </aside>
            }
          </div>
        </article>
        }
      }
    </section>
  `,
})
export class EventoDetalheComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly eventosApi = inject(EventosService);
  private readonly espacosApi = inject(EspacosService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly inscricoesApi = inject(InscricoesService);
  readonly auth = inject(AuthService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;

  readonly avisoInscricao = signal<string | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly evento = signal<Evento | null>(null);
  readonly espaco = signal<Espaco | null>(null);
  readonly sessoes = signal<Sessao[]>([]);

  /** Sessões agrupadas por dia (eventos podem durar vários dias). */
  readonly dias = computed(() => {
    const mapa = new Map<string, Sessao[]>();
    for (const s of [...this.sessoes()].sort((a, b) => a.inicio.localeCompare(b.inicio))) {
      const dia = s.inicio.slice(0, 10);
      mapa.set(dia, [...(mapa.get(dia) ?? []), s]);
    }
    return [...mapa].map(([dia, itens]) => ({ dia, itens }));
  });

  inscrever(sessaoId: number): void {
    this.avisoInscricao.set(null);
    this.inscricoesApi.inscrever(sessaoId).subscribe({
      next: r => this.avisoInscricao.set(r.status === 'CONFIRMADA' ? 'Inscrição confirmada! Sua vaga está reservada.' : 'Sessão lotada. Você entrou na fila de espera e poderá ser promovido automaticamente.'),
      error: err => this.avisoInscricao.set(mensagemDeErro(err, 'Não foi possível realizar a inscrição.'))
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.erro.set('Evento não encontrado.');
      this.carregando.set(false);
      return;
    }

    this.eventosApi.buscar(id).pipe(
      switchMap(evento => forkJoin({
        evento: of(evento),
        espaco: this.espacosApi.buscar(evento.espacoId).pipe(catchError(() => of(null))),
        sessoes: this.sessoesApi.listar().pipe(
          map(lista => lista.filter(s => s.eventoId === evento.id)),
          catchError(() => of([] as Sessao[])),
        ),
      })),
    ).subscribe({
      next: r => {
        this.evento.set(r.evento);
        this.espaco.set(r.espaco);
        this.sessoes.set(r.sessoes);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(mensagemDeErro(err, 'Não foi possível carregar o evento.'));
        this.carregando.set(false);
      },
    });
  }
}
