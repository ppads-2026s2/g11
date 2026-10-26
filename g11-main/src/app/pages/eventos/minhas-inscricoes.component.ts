import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InscricoesService } from '../../core/inscricoes.service';
import { Inscricao } from '../../core/models';
import { mensagemDeErro } from '../../core/util';
@Component({ selector: 'app-minhas-inscricoes', imports: [DatePipe, RouterLink], template: `
<section class="page"><header class="page-head"><div><span class="eyebrow">Área do participante</span><h1>Minhas inscrições</h1><p class="muted">Consulte suas vagas confirmadas e sua posição na fila de espera.</p></div></header>
@if (erro()) { <div class="alert erro" role="alert">{{ erro() }}</div> }
@if (carregando()) { <div class="loading">Carregando inscrições…</div> }
@else if (!inscricoes().length) { <div class="empty"><h2>Você ainda não tem inscrições ativas</h2><p>Explore o catálogo e reserve sua vaga em uma sessão.</p><a class="btn primary" routerLink="/eventos">Ver eventos</a></div> }
@else { <div class="event-grid">@for (i of inscricoes(); track i.id) { <article class="card"><div class="card-top"><span class="category">{{ i.eventoTitulo }}</span><span class="badge" [class.confirmada]="i.status === 'CONFIRMADA'">{{ i.status === 'CONFIRMADA' ? 'Vaga confirmada' : 'Fila de espera' }}</span></div><h2>{{ i.sessaoTitulo }}</h2><p>{{ i.inicio | date:'dd/MM/yyyy HH:mm' }} – {{ i.fim | date:'HH:mm' }}</p><p class="muted">Local: {{ i.espacoNome }}</p><div class="form-actions"><a class="btn secondary" [routerLink]="['/eventos', i.eventoId]">Ver evento</a><button class="btn danger" type="button" (click)="cancelar(i)">Cancelar inscrição</button></div></article> }</div> }</section>` })
export class MinhasInscricoesComponent implements OnInit {
 private readonly api=inject(InscricoesService); readonly inscricoes=signal<Inscricao[]>([]); readonly carregando=signal(true); readonly erro=signal<string|null>(null);
 ngOnInit(){this.carregar();}
 carregar(){this.carregando.set(true);this.api.minhas().subscribe({next:r=>{this.inscricoes.set(r);this.carregando.set(false);},error:e=>{this.erro.set(mensagemDeErro(e,'Não foi possível carregar suas inscrições.'));this.carregando.set(false);}})}
 cancelar(i:Inscricao){if(!confirm(`Cancelar sua inscrição em “${i.sessaoTitulo}”?`))return;this.api.cancelar(i.id).subscribe({next:()=>this.carregar(),error:e=>this.erro.set(mensagemDeErro(e,'Não foi possível cancelar a inscrição.'))});}
}
