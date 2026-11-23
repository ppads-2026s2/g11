import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { EventosService } from '../../core/eventos.service';
import { InscricoesService } from '../../core/inscricoes.service';
import { Evento, Inscricao, Material, Participacao, Sessao } from '../../core/models';
import { MateriaisService } from '../../core/materiais.service';
import { ParticipacoesService } from '../../core/participacoes.service';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import {
  ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, inscricaoAtiva, locaisDoEvento, localDaSessao, mensagemDeErro,
} from '../../core/util';
import { EadValidacaoComponent } from '../../shared/ead-validacao.component';
import { MateriaisEventoComponent } from '../../shared/materiais-evento.component';
import { InscricaoAcaoComponent } from '../../shared/inscricao-acao.component';

@Component({
  selector: 'app-evento-detalhe',
  imports: [RouterLink, DatePipe, InscricaoAcaoComponent, EadValidacaoComponent, MateriaisEventoComponent],
  template: `
    <section class="page">
      <a class="voltar" routerLink="/eventos">← Voltar para eventos</a>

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
                <div class="info"><dt>{{ e.campi.length > 1 ? 'Campi' : 'Campus' }}</dt><dd>{{ locais(e) }}</dd></div>
                <div class="info"><dt>Sessões</dt><dd>{{ e.totalSessoes }}</dd></div>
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
                          <div class="sessao-corpo">
                            <strong>{{ s.titulo }}</strong>
                            @if (s.descricao) { <p class="muted">{{ s.descricao }}</p> }
                            <small class="muted">{{ local(s) }} · {{ s.capacidade }} lugares</small>
                            <app-inscricao-acao [sessao]="s" [inscricao]="minhaInscricao(s.id)" (alterado)="recarregarInscricoes()" />
                            <app-ead-validacao [sessao]="s" [validada]="minhaParticipacao(s.id)" (alterado)="recarregarInscricoes()" />
                          </div>
                        </li>
                      }
                    </ul>
                  </section>
                }
              }

              <app-materiais-evento [materiais]="materiais()" />
            </div>

            @if (auth.ehAdmin()) {
              <aside class="card side">
                <span class="eyebrow">Administração</span>
                <a class="btn primary full" [routerLink]="['/admin/eventos', e.id, 'editar']">Editar evento</a>
                <a class="btn secondary full" routerLink="/admin/sessoes/novo" [queryParams]="{ eventoId: e.id }">Adicionar sessão</a>
                <a class="btn ghost full" routerLink="/admin/inscricoes" [queryParams]="{ eventoId: e.id }">Gerenciar inscrições</a>
                <a class="btn ghost full" routerLink="/admin/materiais" [queryParams]="{ eventoId: e.id }">Materiais</a>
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
  private readonly toast = inject(ToastService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly inscricoesApi = inject(InscricoesService);
  readonly auth = inject(AuthService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;
  readonly locais = locaisDoEvento;
  readonly local = localDaSessao;

  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly evento = signal<Evento | null>(null);
  readonly sessoes = signal<Sessao[]>([]);
  /** Inscrições ativas do usuário logado, por sessão. */
  readonly minhas = signal<Map<number, Inscricao>>(new Map());
  /** Participações EaD/presenciais do usuário, por sessão. */
  readonly participacoes = signal<Map<number, Participacao>>(new Map());
  private readonly participacoesApi = inject(ParticipacoesService);
  private readonly materiaisApi = inject(MateriaisService);
  /** Materiais publicados (o organizador recebe também os rascunhos, filtrados aqui). */
  readonly materiais = signal<Material[]>([]);

  /** Sessões agrupadas por dia (eventos podem durar vários dias). */
  readonly dias = computed(() => {
    const mapa = new Map<string, Sessao[]>();
    for (const s of [...this.sessoes()].sort((a, b) => a.inicio.localeCompare(b.inicio))) {
      const dia = s.inicio.slice(0, 10);
      mapa.set(dia, [...(mapa.get(dia) ?? []), s]);
    }
    return [...mapa].map(([dia, itens]) => ({ dia, itens }));
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.erro.set(this.toast.erro('Evento não encontrado.'));
      this.carregando.set(false);
      return;
    }

    this.eventosApi.buscar(id).pipe(
      switchMap(evento => forkJoin({
        evento: of(evento),
        sessoes: this.sessoesApi.listar(evento.id).pipe(catchError(() => of([] as Sessao[]))),
        minhas: this.inscricoesApi.minhas().pipe(catchError(() => of([] as Inscricao[]))),
        participacoes: this.participacoesApi.minhas().pipe(catchError(() => of([] as Participacao[]))),
        materiais: this.materiaisApi.listar(evento.id).pipe(catchError(() => of([] as Material[]))),
      })),
    ).subscribe({
      next: r => {
        this.evento.set(r.evento);
        this.sessoes.set(r.sessoes);
        this.minhas.set(this.indexar(r.minhas));
        this.participacoes.set(new Map(r.participacoes.map(x => [x.sessaoId, x])));
        this.materiais.set(r.materiais.filter(m => m.publicado));
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar o evento.')));
        this.carregando.set(false);
      },
    });
  }

  minhaParticipacao(sessaoId: number): Participacao | null {
    return this.participacoes().get(sessaoId) ?? null;
  }

  minhaInscricao(sessaoId: number): Inscricao | null {
    return this.minhas().get(sessaoId) ?? null;
  }

  /** Após inscrever/cancelar: atualiza vagas, fila e a situação do usuário. */
  recarregarInscricoes(): void {
    const evento = this.evento();
    if (!evento) return;
    forkJoin({
      sessoes: this.sessoesApi.listar(evento.id),
      minhas: this.inscricoesApi.minhas(),
      participacoes: this.participacoesApi.minhas(),
    }).subscribe({
      next: r => {
        this.sessoes.set(r.sessoes);
        this.minhas.set(this.indexar(r.minhas));
        this.participacoes.set(new Map(r.participacoes.map(x => [x.sessaoId, x])));
      },
    });
  }

  private indexar(lista: Inscricao[]): Map<number, Inscricao> {
    return new Map(lista.filter(inscricaoAtiva).map(i => [i.sessaoId, i]));
  }
}
