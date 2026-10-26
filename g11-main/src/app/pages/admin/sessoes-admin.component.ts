import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventosService } from '../../core/eventos.service';
import { Evento, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import { formatarPeriodo, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-sessoes-admin',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Administração</span>
          <h1>Sessões</h1>
          <p class="muted">Palestras e atividades que compõem cada evento.</p>
        </div>
        <div class="actions">
          <a class="btn primary" routerLink="/admin/sessoes/novo" [queryParams]="filtroEvento() ? { eventoId: filtroEvento() } : null">Nova sessão</a>
        </div>
      </header>

      <div class="card filters">
        <div class="field grow">
          <label for="evento">Filtrar por evento</label>
          <select id="evento" (change)="filtroEvento.set(+$any($event.target).value || null)">
            <option value="">Todos os eventos</option>
            @for (e of eventos(); track e.id) {
              <option [value]="e.id" [selected]="filtroEvento() === e.id">{{ e.titulo }}</option>
            }
          </select>
        </div>
      </div>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando sessões…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else if (filtradas().length === 0) {
        <div class="empty">
          <h2>Nenhuma sessão encontrada</h2>
          <p>Cadastre sessões para detalhar a programação dos eventos.</p>
        </div>
      } @else {
        <div class="card table-card">
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Lista de sessões</caption>
              <thead>
                <tr>
                  <th scope="col">Sessão</th>
                  <th scope="col">Evento</th>
                  <th scope="col">Período</th>
                  <th scope="col">Espaço</th>
                  <th scope="col" class="num">Capacidade</th>
                  <th scope="col"><span class="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                @for (s of filtradas(); track s.id) {
                  <tr>
                    <td><strong>{{ s.titulo }}</strong></td>
                    <td><a [routerLink]="['/eventos', s.eventoId]">{{ s.eventoTitulo }}</a></td>
                    <td>{{ periodo(s.inicio, s.fim) }}</td>
                    <td>{{ s.espacoNome }}</td>
                    <td class="num">{{ s.capacidade }}</td>
                    <td>
                      <div class="row-actions">
                        <a class="btn sm secondary" [routerLink]="['/admin/sessoes', s.id, 'editar']" [attr.aria-label]="'Editar ' + s.titulo">Editar</a>
                        <a class="btn sm secondary" [routerLink]="['/admin/sessoes', s.id, 'inscricoes']">Inscrições</a>
                        <button type="button" class="btn sm danger" [attr.aria-label]="'Excluir ' + s.titulo" (click)="excluir(s)">Excluir</button>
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
export class SessoesAdminComponent implements OnInit {
  private readonly sessoesApi = inject(SessoesService);
  private readonly eventosApi = inject(EventosService);
  private readonly toast = inject(ToastService);

  readonly periodo = formatarPeriodo;

  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly sessoes = signal<Sessao[]>([]);
  readonly eventos = signal<Evento[]>([]);
  readonly filtroEvento = signal<number | null>(null);

  readonly filtradas = computed(() => {
    const evento = this.filtroEvento();
    return this.sessoes()
      .filter(s => !evento || s.eventoId === evento)
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  });

  ngOnInit(): void {
    forkJoin({ sessoes: this.sessoesApi.listar(), eventos: this.eventosApi.listar() }).subscribe({
      next: r => {
        this.sessoes.set(r.sessoes);
        this.eventos.set([...r.eventos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')));
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(mensagemDeErro(err, 'Não foi possível carregar as sessões.'));
        this.carregando.set(false);
      },
    });
  }

  excluir(sessao: Sessao): void {
    if (!confirm(`Excluir a sessão “${sessao.titulo}”? Esta ação não pode ser desfeita.`)) return;
    this.sessoesApi.excluir(sessao.id).subscribe({
      next: () => {
        this.sessoes.update(lista => lista.filter(s => s.id !== sessao.id));
        this.toast.sucesso('Sessão excluída.');
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível excluir a sessão.')),
    });
  }
}
