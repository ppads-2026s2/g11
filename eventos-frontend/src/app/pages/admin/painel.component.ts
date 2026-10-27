import { ToastService } from '../../core/toast.service';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EspacosService } from '../../core/espacos.service';
import { EventosService } from '../../core/eventos.service';
import { Espaco, Evento, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, mensagemDeErro, locaisDoEvento } from '../../core/util';

@Component({
  selector: 'app-painel',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>Painel</h1>
          <p class="muted">Visão geral de eventos, sessões e espaços.</p>
        </div>
        <div class="actions">
          <a class="btn primary" routerLink="/admin/eventos/novo">Novo evento</a>
          <a class="btn secondary" routerLink="/admin/disponibilidade">Consultar disponibilidade</a>
        </div>
      </header>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando indicadores…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else {
        <div class="stats">
          <div class="stat"><strong>{{ eventos().length }}</strong><span>Eventos cadastrados</span></div>
          <div class="stat"><strong>{{ ativos() }}</strong><span>Em breve ou acontecendo</span></div>
          <div class="stat"><strong>{{ sessoes().length }}</strong><span>Sessões</span></div>
          <div class="stat"><strong>{{ espacosAtivos() }}</strong><span>Espaços ativos (de {{ espacos().length }})</span></div>
        </div>

        <div class="card table-card">
          <div class="card-head">
            <h2>Próximos eventos</h2>
            <a class="link" routerLink="/admin/eventos">Ver todos</a>
          </div>
          @if (proximos().length === 0) {
            <p class="muted">Não há eventos futuros cadastrados.</p>
          } @else {
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Próximos eventos</caption>
                <thead>
                  <tr><th scope="col">Evento</th><th scope="col">Período</th><th scope="col">Espaço</th><th scope="col">Situação</th></tr>
                </thead>
                <tbody>
                  @for (e of proximos(); track e.id) {
                    <tr>
                      <td><a [routerLink]="['/eventos', e.id]"><strong>{{ e.titulo }}</strong></a><small>{{ e.categoria }}</small></td>
                      <td>{{ periodo(e.inicio, e.fim) }}</td>
                      <td>{{ locais(e) }}</td>
                      <td><span [class]="'badge ' + estado(e)">{{ rotulo[estado(e)] }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class PainelComponent implements OnInit {
  private readonly eventosApi = inject(EventosService);
  private readonly toast = inject(ToastService);
  private readonly espacosApi = inject(EspacosService);
  private readonly sessoesApi = inject(SessoesService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;

  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly eventos = signal<Evento[]>([]);
  readonly espacos = signal<Espaco[]>([]);
  readonly sessoes = signal<Sessao[]>([]);

  readonly ativos = computed(() => this.eventos().filter(e => estadoDoEvento(e) !== 'realizado').length);
  readonly espacosAtivos = computed(() => this.espacos().filter(e => e.ativo).length);
  readonly proximos = computed(() =>
    this.eventos()
      .filter(e => estadoDoEvento(e) !== 'realizado')
      .sort((a, b) => a.inicio.localeCompare(b.inicio))
      .slice(0, 6),
  );

  ngOnInit(): void {
    forkJoin({
      eventos: this.eventosApi.listar(),
      espacos: this.espacosApi.listar(),
      sessoes: this.sessoesApi.listar(),
    }).subscribe({
      next: r => {
        this.eventos.set(r.eventos);
        this.espacos.set(r.espacos);
        this.sessoes.set(r.sessoes);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar o painel.')));
        this.carregando.set(false);
      },
    });
  }
}
