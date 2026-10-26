import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventosService } from '../../core/eventos.service';
import { Evento, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import { ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, mensagemDeErro, normalizar } from '../../core/util';

@Component({
  selector: 'app-eventos-admin',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>Gerenciar eventos</h1>
          <p class="muted">Crie, edite e exclua eventos da programação.</p>
        </div>
        <div class="actions">
          <a class="btn primary" routerLink="/admin/eventos/novo">Novo evento</a>
        </div>
      </header>

      <div class="card filters">
        <div class="field grow">
          <label for="busca">Buscar</label>
          <input id="busca" type="search" placeholder="Título, categoria ou espaço"
                 [value]="busca()" (input)="busca.set($any($event.target).value)">
        </div>
      </div>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando eventos…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else if (filtrados().length === 0) {
        <div class="empty">
          <h2>Nenhum evento encontrado</h2>
          <p>Cadastre um novo evento ou altere a busca.</p>
        </div>
      } @else {
        <div class="card table-card">
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Lista de eventos</caption>
              <thead>
                <tr>
                  <th scope="col">Evento</th>
                  <th scope="col">Período</th>
                  <th scope="col">Espaço</th>
                  <th scope="col" class="num">Capacidade</th>
                  <th scope="col" class="num">Sessões</th>
                  <th scope="col">Situação</th>
                  <th scope="col"><span class="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                @for (e of filtrados(); track e.id) {
                  <tr>
                    <td><a [routerLink]="['/eventos', e.id]"><strong>{{ e.titulo }}</strong></a><small>{{ e.categoria }}</small></td>
                    <td>{{ periodo(e.inicio, e.fim) }}</td>
                    <td>{{ e.espacoNome }}</td>
                    <td class="num">{{ e.capacidade }}</td>
                    <td class="num">{{ totalSessoes(e.id) }}</td>
                    <td><span [class]="'badge ' + estado(e)">{{ rotulo[estado(e)] }}</span></td>
                    <td>
                      <div class="row-actions">
                        <a class="btn sm secondary" [routerLink]="['/admin/eventos', e.id, 'editar']" [attr.aria-label]="'Editar ' + e.titulo">Editar</a>
                        <a class="btn sm secondary" [routerLink]="['/admin/eventos', e.id, 'inscricoes']">Inscrições</a>
                        <button type="button" class="btn sm danger" [attr.aria-label]="'Excluir ' + e.titulo" (click)="excluir(e)">Excluir</button>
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
export class EventosAdminComponent implements OnInit {
  private readonly eventosApi = inject(EventosService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly toast = inject(ToastService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;

  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly eventos = signal<Evento[]>([]);
  readonly sessoes = signal<Sessao[]>([]);
  readonly busca = signal('');

  readonly filtrados = computed(() => {
    const termo = normalizar(this.busca());
    return this.eventos()
      .filter(e => !termo || normalizar(`${e.titulo} ${e.categoria} ${e.espacoNome}`).includes(termo))
      .sort((a, b) => b.inicio.localeCompare(a.inicio));
  });

  ngOnInit(): void {
    this.carregar();
  }

  totalSessoes(eventoId: number): number {
    return this.sessoes().filter(s => s.eventoId === eventoId).length;
  }

  excluir(evento: Evento): void {
    const total = this.totalSessoes(evento.id);
    if (total > 0) {
      // O backend não exclui em cascata: evita um erro de integridade no banco.
      this.toast.erro(`Remova as ${total} sessão(ões) de “${evento.titulo}” antes de excluir o evento.`);
      return;
    }
    if (!confirm(`Excluir o evento “${evento.titulo}”? Esta ação não pode ser desfeita.`)) return;

    this.eventosApi.excluir(evento.id).subscribe({
      next: () => {
        this.eventos.update(lista => lista.filter(e => e.id !== evento.id));
        this.toast.sucesso('Evento excluído.');
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível excluir o evento.')),
    });
  }

  private carregar(): void {
    forkJoin({ eventos: this.eventosApi.listar(), sessoes: this.sessoesApi.listar() }).subscribe({
      next: r => {
        this.eventos.set(r.eventos);
        this.sessoes.set(r.sessoes);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(mensagemDeErro(err, 'Não foi possível carregar os eventos.'));
        this.carregando.set(false);
      },
    });
  }
}
