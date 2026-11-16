import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventosService } from '../../core/eventos.service';
import { Evento } from '../../core/models';
import { CertificadosRelatoriosService, RelatorioEvento, ParticipanteEvento } from '../../core/certificados-relatorios.service';
import { ToastService } from '../../core/toast.service';
import { mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-relatorios-admin',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head"><div><span class="eyebrow">Organização</span><h1>Relatórios e certificados</h1><p class="muted">Consulte inscrições e presenças, cadastre palestrantes e voluntários e emita certificados.</p></div></header>
      <div class="card filters"><div class="field grow"><label for="evento-rel">Evento</label><select id="evento-rel" (change)="selecionar(+$any($event.target).value || null)"><option value="">Selecione um evento</option>@for (e of eventos(); track e.id) {<option [value]="e.id">{{e.titulo}}</option>}</select></div></div>
      @if (erro()) { <div class="alert erro" role="alert">{{erro()}}</div> }
      @if (relatorio(); as r) {
        <div class="card-head"><h2>Indicadores — {{r.eventoTitulo}}</h2><a class="btn sm secondary" [routerLink]="['/admin/inscricoes']" [queryParams]="{eventoId: r.eventoId}">Ver inscritos e check-in</a></div>
        <div class="stats">
          <div class="stat"><strong>{{r.totalInscricoes}}</strong><span>Inscrições</span></div><div class="stat"><strong>{{r.confirmadas}}</strong><span>Confirmadas</span></div>
          <div class="stat"><strong>{{r.emEspera}}</strong><span>Fila de espera</span></div><div class="stat"><strong>{{r.canceladas}}</strong><span>Canceladas</span></div>
          <div class="stat"><strong>{{r.presentes}}</strong><span>Presentes</span></div><div class="stat"><strong>{{r.ausentes}}</strong><span>Ausentes</span></div>
          <div class="stat"><strong>{{r.percentualPresenca}}%</strong><span>Presença entre confirmados</span></div>
        </div>
        <div class="card table-card"><div class="card-head"><h2>Presença por sessão</h2><button class="btn sm secondary" type="button" (click)="exportar(r)">Exportar CSV</button></div>
          <div class="table-wrap"><table><thead><tr><th>Sessão</th><th>Inscrições</th><th>Confirmadas</th><th>Presentes</th><th>Ausentes</th></tr></thead><tbody>@for (s of r.sessoes; track s.sessaoId) {<tr><td>{{s.sessaoTitulo}}</td><td>{{s.inscricoes}}</td><td>{{s.confirmadas}}</td><td>{{s.presentes}}</td><td>{{s.ausentes}}</td></tr>}</tbody></table></div>
        </div>
        <div class="card table-card"><div class="card-head"><h2>Cadastrar palestrante ou voluntário</h2></div>
          <div class="filters"><div class="field grow"><label for="nome-p">Nome</label><input id="nome-p" [value]="nome()" (input)="nome.set($any($event.target).value)" placeholder="Nome completo"></div>
          <div class="field grow"><label for="email-p">E-mail</label><input id="email-p" type="email" [value]="email()" (input)="email.set($any($event.target).value)" placeholder="email@exemplo.com"></div>
          <div class="field"><label for="tipo-p">Tipo</label><select id="tipo-p" [value]="tipo()" (change)="tipo.set($any($event.target).value)"><option value="PALESTRANTE">Palestrante</option><option value="VOLUNTARIO">Voluntário</option></select></div>
          <div class="field grow"><label for="funcao-p">Função (opcional)</label><input id="funcao-p" [value]="funcao()" (input)="funcao.set($any($event.target).value)" placeholder="Ex.: apoio, mediação"></div>
          <button class="btn primary" type="button" (click)="cadastrar()" [disabled]="salvando()">Cadastrar</button></div>
          <div class="table-wrap"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Tipo</th><th>Função</th><th>Certificado</th></tr></thead><tbody>@for (p of participantes(); track p.id) {<tr><td>{{p.nome}}</td><td>{{p.email}}</td><td>{{p.tipo === 'PALESTRANTE' ? 'Palestrante' : 'Voluntário'}}</td><td>{{p.funcao || '—'}}</td><td><button class="btn sm secondary" type="button" (click)="certificadoExtra(p)">Baixar PDF</button></td></tr>} @empty {<tr><td colspan="5">Nenhum palestrante ou voluntário cadastrado.</td></tr>}</tbody></table></div>
        </div>
      } @else if (eventoId()) { <div class="loading">Carregando relatório…</div> } @else { <div class="empty"><p>Selecione um evento para visualizar os relatórios e gerenciar certificados.</p></div> }
    </section>
  `,
})
export class RelatoriosAdminComponent implements OnInit {
  private eventosApi = inject(EventosService); private api = inject(CertificadosRelatoriosService); private toast = inject(ToastService);
  readonly eventos = signal<Evento[]>([]); readonly eventoId = signal<number | null>(null); readonly relatorio = signal<RelatorioEvento | null>(null);
  readonly participantes = signal<ParticipanteEvento[]>([]); readonly erro = signal<string | null>(null); readonly salvando = signal(false);
  readonly nome = signal(''); readonly email = signal(''); readonly tipo = signal('PALESTRANTE'); readonly funcao = signal('');
  ngOnInit() { this.eventosApi.listar().subscribe({next: x => this.eventos.set(x), error: e => this.erro.set(mensagemDeErro(e,'Falha ao carregar eventos.'))}); }
  selecionar(id: number | null) { this.eventoId.set(id); this.relatorio.set(null); if (!id) return; this.atualizar(id); }
  private atualizar(id: number) {
    this.api.relatorio(id).subscribe({next: r => this.relatorio.set(r), error: e => this.erro.set(mensagemDeErro(e,'Falha ao carregar relatório.'))});
    this.api.participantes(id).subscribe({next: p => this.participantes.set(p), error: e => this.erro.set(mensagemDeErro(e,'Falha ao carregar participantes.'))});
  }
  cadastrar() {
    const id = this.eventoId(); if (!id || !this.nome().trim() || !this.email().trim()) { this.toast.erro('Informe nome e e-mail.'); return; }
    this.salvando.set(true);
    this.api.cadastrar(id,{nome:this.nome().trim(),email:this.email().trim(),tipo:this.tipo(),funcao:this.funcao().trim()}).subscribe({
      next: () => { this.toast.sucesso('Participante cadastrado.'); this.nome.set(''); this.email.set(''); this.funcao.set(''); this.salvando.set(false); this.atualizar(id); },
      error: e => { this.toast.erro(mensagemDeErro(e,'Não foi possível cadastrar.')); this.salvando.set(false); }
    });
  }
  certificadoExtra(p: ParticipanteEvento) { const id=this.eventoId(); if(!id)return; this.api.certificadoParticipante(id,p.id).subscribe({next:b=>this.baixar(b,`certificado-${p.id}.pdf`),error:e=>this.toast.erro(mensagemDeErro(e,'Falha ao emitir certificado.'))}); }
  exportar(r: RelatorioEvento) {
    const linhas = [['Sessão','Inscrições','Confirmadas','Presentes','Ausentes'],...r.sessoes.map(s=>[s.sessaoTitulo,s.inscricoes,s.confirmadas,s.presentes,s.ausentes])];
    const csv='\uFEFF'+linhas.map(l=>l.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
    this.baixar(new Blob([csv],{type:'text/csv;charset=utf-8'}),`relatorio-${r.eventoId}.csv`);
  }
  private baixar(blob: Blob, nome: string) { const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=nome; a.click(); URL.revokeObjectURL(url); }
}
