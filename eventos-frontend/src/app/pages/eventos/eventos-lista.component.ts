import { DatePipe } from '@angular/common';
import { ToastService } from '../../core/toast.service';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventosService } from '../../core/eventos.service';
import { Evento } from '../../core/models';
import {
  ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, locaisDoEvento, mensagemDeErro, normalizar, sobrepoe, unicos,
} from '../../core/util';

@Component({
  selector: 'app-eventos-lista',
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Programação FCI</span>
          <h1>Eventos</h1>
          <p class="muted">Encontre palestras, oficinas, workshops e outras atividades acadêmicas.</p>
        </div>
      </header>

      <div class="card filters" role="search">
        <div class="field grow">
          <label for="busca">Buscar</label>
          <input id="busca" type="search" placeholder="Título, tema, categoria ou local"
                 [value]="busca()" (input)="busca.set($any($event.target).value)">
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
          <input type="checkbox" [checked]="incluirRealizados()" [disabled]="!!data()"
                 (change)="incluirRealizados.set($any($event.target).checked)">
          Incluir eventos já realizados
        </label>
      </div>

      <div class="chips" role="group" aria-label="Filtrar por categoria">
        @for (c of categorias(); track c) {
          <button type="button" class="chip" [class.ativo]="categoria() === c"
                  [attr.aria-pressed]="categoria() === c" (click)="categoria.set(c)">{{ c }}</button>
        }
      </div>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando eventos…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">
          <span>{{ erro() }}</span>
          <button type="button" class="btn sm" (click)="carregar()">Tentar novamente</button>
        </div>
      } @else if (filtrados().length === 0) {
        <div class="empty">
          <h2>Nenhum evento encontrado</h2>
          <p>Ajuste a busca, a categoria ou a data para ver outros eventos.</p>
        </div>
      } @else {
        <p class="muted contagem" aria-live="polite">
          {{ filtrados().length === 1 ? '1 evento' : filtrados().length + ' eventos' }}
        </p>
        <div class="event-grid">
          @for (e of filtrados(); track e.id) {
            <a class="event-card" [routerLink]="['/eventos', e.id]">
              <div class="date-box" aria-hidden="true">
                <strong>{{ e.inicio | date: 'dd' }}</strong>
                <span>{{ e.inicio | date: 'MMM' }}</span>
              </div>
              <div class="event-main">
                <div class="card-top">
                  <span class="category">{{ e.categoria }}</span>
                  <span [class]="'badge ' + estado(e)">{{ rotulo[estado(e)] }}</span>
                </div>
                <h2>{{ e.titulo }}</h2>
                @if (e.descricao) { <p class="descricao">{{ e.descricao }}</p> }
                <ul class="event-meta">
                  <li>{{ periodo(e.inicio, e.fim) }}</li>
                  <li>{{ locais(e) }}</li>
                  <li>{{ e.capacidade }} lugares</li>
                </ul>
              </div>
            </a>
          }
        </div>
      }
    </section>
  `,
})
export class EventosListaComponent implements OnInit {
  private readonly api = inject(EventosService);
  private readonly toast = inject(ToastService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;
  readonly locais = locaisDoEvento;

  readonly eventos = signal<Evento[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);

  readonly busca = signal('');
  readonly categoria = signal('Todas');
  readonly data = signal('');
  readonly incluirRealizados = signal(false);

  readonly categorias = computed(() => ['Todas', ...unicos(this.eventos().map(e => e.categoria))]);

  readonly filtrados = computed(() => {
    const termo = normalizar(this.busca());
    const categoria = this.categoria();
    const data = this.data();
    const agora = new Date();

    let inicioDia: Date | null = null;
    let fimDia: Date | null = null;
    if (data) {
      inicioDia = new Date(`${data}T00:00:00`);
      fimDia = new Date(inicioDia.getTime() + 24 * 60 * 60 * 1000);
    }

    return this.eventos()
      .filter(e => {
        if (categoria !== 'Todas' && e.categoria !== categoria) return false;
        if (termo && !normalizar(`${e.titulo} ${e.descricao ?? ''} ${e.categoria} ${e.campi.join(' ')}`).includes(termo)) return false;
        if (inicioDia && fimDia) return sobrepoe(e.inicio, e.fim, inicioDia, fimDia);
        return this.incluirRealizados() || estadoDoEvento(e, agora) !== 'realizado';
      })
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.api.listar().subscribe({
      next: lista => {
        this.eventos.set(lista);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar os eventos.')));
        this.carregando.set(false);
      },
    });
  }
}
