import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { InscricoesService } from '../../core/inscricoes.service';
import { Inscricao } from '../../core/models';
import { mensagemDeErro } from '../../core/util';
@Component({ selector: 'app-inscricoes-evento', imports: [DatePipe, RouterLink], template: `
<section class="page"><a class="voltar" routerLink="/admin/eventos">← Voltar para eventos</a><header class="page-head"><div><span class="eyebrow">Organização</span><h1>Inscrições do evento</h1><p class="muted">Participantes inscritos em todas as sessões deste evento.</p></div></header>
@if (erro()) { <div class="alert erro">{{ erro() }}</div> } @if (carregando()) { <div class="loading">Carregando inscrições…</div> } @else if (!inscricoes().length) { <div class="empty"><h2>Nenhuma inscrição</h2><p>Ainda não há participantes inscritos neste evento.</p></div> } @else { <div class="card table-card"><div class="table-wrap"><table><thead><tr><th>Sessão</th><th>Participante</th><th>E-mail</th><th>Data da inscrição</th><th>Status</th></tr></thead><tbody>@for (i of inscricoes(); track i.id) {<tr><td>{{ i.sessaoTitulo }}</td><td>{{ i.participanteNome }}</td><td>{{ i.participanteEmail }}</td><td>{{ i.criadaEm | date:'dd/MM/yyyy HH:mm' }}</td><td>{{ rotulo(i.status) }}</td></tr>}</tbody></table></div></div> }</section>` })
export class InscricoesEventoComponent implements OnInit {
 private readonly route=inject(ActivatedRoute); private readonly api=inject(InscricoesService); readonly inscricoes=signal<Inscricao[]>([]); readonly carregando=signal(true); readonly erro=signal<string|null>(null);
 rotulo(s:Inscricao['status']) { return ({CONFIRMADA:'Vaga confirmada',FILA_ESPERA:'Fila de espera',CANCELADA:'Cancelada'} as const)[s]; }
 ngOnInit(){const id=Number(this.route.snapshot.paramMap.get('id'));this.api.listarDoEvento(id).subscribe({next:r=>{this.inscricoes.set(r);this.carregando.set(false);},error:e=>{this.erro.set(mensagemDeErro(e,'Não foi possível carregar as inscrições deste evento.'));this.carregando.set(false);}})}
}
