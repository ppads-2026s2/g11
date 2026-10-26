import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventosService } from '../../core/eventos.service';
import { Evento, Sessao } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { forkJoin } from 'rxjs';
import {
  ROTULO_ESTADO, estadoDoEvento, formatarPeriodo, mensagemDeErro, normalizar, sobrepoe, unicos,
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

      <div class="chips" role="group" aria-label="Tipo de catálogo"><button type="button" class="chip" [class.ativo]="tipo() === 'eventos'" (click)="tipo.set('eventos')">Eventos</button><button type="button" class="chip" [class.ativo]="tipo() === 'sessoes'" (click)="tipo.set('sessoes')">Sessões</button></div>

      @if (tipo() === 'eventos') {
      <div class="chips" role="group" aria-label="Filtrar por categoria">
        @for (c of categorias(); track c) {
          <button type="button" class="chip" [class.ativo]="categoria() === c"
                  [attr.aria-pressed]="categoria() === c" (click)="categoria.set(c)">{{ c }}</button>
        }
      </div>
      }

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando eventos…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">
          <span>{{ erro() }}</span>
          <button type="button" class="btn sm" (click)="carregar()">Tentar novamente</button>
        </div>
      } @else if (tipo() === 'sessoes' && sessoesFiltradas().length === 0) {
        <div class="empty"><h2>Nenhuma sessão encontrada</h2><p>Ajuste a busca ou a data para ver outras atividades.</p></div>
      } @else if (tipo() === 'sessoes') {
        <p class="muted contagem">{{ sessoesFiltradas().length }} sessões encontradas</p>
        <div class="event-grid">@for (s of sessoesFiltradas(); track s.id) {<a class="event-card" [routerLink]="['/eventos', s.eventoId]"><div class="date-box"><strong>{{ s.inicio | date:'dd' }}</strong><span>{{ s.inicio | date:'MMM' }}</span></div><div class="event-main"><div class="card-top"><span class="category">{{ s.eventoTitulo }}</span></div><h2>{{ s.titulo }}</h2>@if (s.descricao) { <p class="descricao">{{ s.descricao }}</p> }<ul class="event-meta"><li>{{ s.inicio | date:'dd/MM/yyyy HH:mm' }} – {{ s.fim | date:'HH:mm' }}</li><li>{{ s.espacoNome }}</li><li>{{ s.capacidade }} lugares</li></ul></div></a>}</div>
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
                  <li>{{ e.espacoNome }}</li>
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
  private readonly sessoesApi = inject(SessoesService);

  readonly rotulo = ROTULO_ESTADO;
  readonly estado = estadoDoEvento;
  readonly periodo = formatarPeriodo;

  readonly eventos = signal<Evento[]>([]);
  readonly sessoes = signal<Sessao[]>([]);
  readonly tipo = signal<'eventos' | 'sessoes'>('eventos');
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
        if (termo && !normalizar(`${e.titulo} ${e.descricao ?? ''} ${e.categoria} ${e.espacoNome}`).includes(termo)) return false;
        if (inicioDia && fimDia) return sobrepoe(e.inicio, e.fim, inicioDia, fimDia);
        return this.incluirRealizados() || estadoDoEvento(e, agora) !== 'realizado';
      })
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  });

  readonly sessoesFiltradas = computed(() => {
    const termo = normalizar(this.busca()); const data = this.data();
    return this.sessoes().filter(s => {
      if (termo && !normalizar(`${s.titulo} ${s.descricao ?? ''} ${s.eventoTitulo} ${s.espacoNome}`).includes(termo)) return false;
      if (data && !(s.inicio.slice(0,10) <= data && s.fim.slice(0,10) >= data)) return false;
      return this.incluirRealizados() || s.fim >= new Date().toISOString().slice(0,19);
    }).sort((a,b) => a.inicio.localeCompare(b.inicio));
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    forkJoin({ eventos: this.api.listar(), sessoes: this.sessoesApi.listar() }).subscribe({
      next: r => { this.eventos.set(r.eventos); this.sessoes.set(r.sessoes); this.carregando.set(false); },
      error: err => { this.erro.set(mensagemDeErro(err, 'Não foi possível carregar eventos e sessões.')); this.carregando.set(false); },
    });
  }
}
