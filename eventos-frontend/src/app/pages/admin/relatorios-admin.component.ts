import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CertificadosRelatoriosService, ParticipanteEvento, RelatorioEvento } from '../../core/certificados-relatorios.service';
import { EventosService } from '../../core/eventos.service';
import { InscricoesService } from '../../core/inscricoes.service';
import { Evento } from '../../core/models';
import { ParticipacoesService } from '../../core/participacoes.service';
import { ToastService } from '../../core/toast.service';
import { ROTULO_MODALIDADE, baixarArquivo, baixarCsv, mensagemDeErro } from '../../core/util';

@Component({
  selector: 'app-relatorios-admin',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Organização</span>
          <h1>Relatórios e certificados</h1>
          <p class="muted">Inscrições, presenças e participação (presencial e EaD) de cada evento; palestrantes, voluntários e certificados.</p>
        </div>
      </header>

      <div class="card filters">
        <div class="field grow">
          <label for="evento-rel">Evento</label>
          <select id="evento-rel" (change)="selecionar(+$any($event.target).value || null)">
            <option value="">Selecione um evento</option>
            @for (e of eventos(); track e.id) { <option [value]="e.id">{{ e.titulo }}</option> }
          </select>
        </div>
      </div>

      @if (relatorio(); as r) {
        <div class="card-head">
          <h2>Indicadores — {{ r.eventoTitulo }}</h2>
          <div class="actions">
            <a class="btn sm secondary" [routerLink]="['/admin/inscricoes']" [queryParams]="{ eventoId: r.eventoId }">Check-in e presença</a>
            <button class="btn sm secondary" type="button" (click)="exportarListaPresenca(r)">Lista de presença (CSV)</button>
          </div>
        </div>

        <h3 class="secao">Inscrições</h3>
        <div class="stats">
          <div class="stat"><strong>{{ r.totalInscricoes }}</strong><span>Inscrições</span></div>
          <div class="stat"><strong>{{ r.confirmadas }}</strong><span>Confirmadas</span></div>
          <div class="stat"><strong>{{ r.emEspera }}</strong><span>Fila de espera</span></div>
          <div class="stat"><strong>{{ r.canceladas }}</strong><span>Canceladas</span></div>
        </div>

        <h3 class="secao">Presença e participação</h3>
        <div class="stats">
          <div class="stat"><strong>{{ r.presentes }}</strong><span>Inscritos presentes</span></div>
          <div class="stat"><strong>{{ r.ausentes }}</strong><span>Inscritos ausentes</span></div>
          <div class="stat"><strong>{{ r.percentualPresenca }}%</strong><span>Presença entre confirmados</span></div>
          <div class="stat"><strong>{{ r.presentesSemInscricao }}</strong><span>Presentes sem inscrição</span></div>
          <div class="stat"><strong>{{ r.participantesEad }}</strong><span>EaD (TV Mackenzie)</span></div>
          <div class="stat"><strong>{{ r.totalParticipantes }}</strong><span>Total de participantes</span></div>
          <div class="stat"><strong>{{ r.materiaisPublicados }}</strong><span>Materiais publicados</span></div>
        </div>

        <div class="card table-card">
          <div class="card-head"><h2>Participação por sessão</h2><button class="btn sm secondary" type="button" (click)="exportar(r)">Exportar CSV</button></div>
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Participação por sessão</caption>
              <thead>
                <tr>
                  <th scope="col">Sessão</th>
                  <th scope="col" class="num">Inscrições</th>
                  <th scope="col" class="num">Confirmadas</th>
                  <th scope="col" class="num">Presentes</th>
                  <th scope="col" class="num">Ausentes</th>
                  <th scope="col" class="num">Sem inscrição</th>
                  <th scope="col" class="num">EaD</th>
                  <th scope="col" class="num">Total</th>
                </tr>
              </thead>
              <tbody>
                @for (s of r.sessoes; track s.sessaoId) {
                  <tr>
                    <td>{{ s.sessaoTitulo }}</td>
                    <td class="num">{{ s.inscricoes }}</td>
                    <td class="num">{{ s.confirmadas }}</td>
                    <td class="num">{{ s.presentes }}</td>
                    <td class="num">{{ s.ausentes }}</td>
                    <td class="num">{{ s.semInscricao }}</td>
                    <td class="num">{{ s.ead }}</td>
                    <td class="num"><strong>{{ s.totalParticipantes }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card table-card secao-card">
          <div class="card-head"><h2>Palestrantes e voluntários</h2></div>
          <form class="filters walkin" (submit)="$event.preventDefault(); cadastrar()">
            <div class="field grow"><label for="nome-p">Nome</label><input id="nome-p" [value]="nome()" (input)="nome.set($any($event.target).value)" placeholder="Nome completo"></div>
            <div class="field grow"><label for="email-p">E-mail</label><input id="email-p" type="email" [value]="email()" (input)="email.set($any($event.target).value)" placeholder="email@exemplo.com"></div>
            <div class="field"><label for="tipo-p">Tipo</label>
              <select id="tipo-p" (change)="tipo.set($any($event.target).value)">
                <option value="PALESTRANTE" [selected]="tipo() === 'PALESTRANTE'">Palestrante</option>
                <option value="VOLUNTARIO" [selected]="tipo() === 'VOLUNTARIO'">Voluntário</option>
              </select>
            </div>
            <div class="field grow"><label for="funcao-p">Função <span class="muted">(opcional)</span></label><input id="funcao-p" [value]="funcao()" (input)="funcao.set($any($event.target).value)" placeholder="Ex.: mediação, credenciamento"></div>
            <button class="btn primary" type="submit" [disabled]="salvando()">Cadastrar</button>
          </form>
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Palestrantes e voluntários</caption>
              <thead><tr><th scope="col">Nome</th><th scope="col">E-mail</th><th scope="col">Tipo</th><th scope="col">Função</th><th scope="col"><span class="sr-only">Certificado</span></th></tr></thead>
              <tbody>
                @for (p of participantes(); track p.id) {
                  <tr>
                    <td>{{ p.nome }}</td>
                    <td>{{ p.email }}</td>
                    <td>{{ p.tipo === 'PALESTRANTE' ? 'Palestrante' : 'Voluntário' }}</td>
                    <td>{{ p.funcao || '—' }}</td>
                    <td><div class="row-actions"><button class="btn sm secondary" type="button" (click)="certificadoExtra(p)">Certificado PDF</button></div></td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="muted">Nenhum palestrante ou voluntário cadastrado.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <p class="hint">Certificados de alunos (inscritos presentes, presentes sem inscrição e EaD) são emitidos em Organização → Inscrições, e cada aluno também baixa o seu em “Minhas inscrições”.</p>
      } @else if (eventoId()) {
        <div class="loading" aria-busy="true">Carregando relatório…</div>
      } @else {
        <div class="empty"><p>Selecione um evento para ver os relatórios e gerenciar certificados.</p></div>
      }
    </section>
  `,
})
export class RelatoriosAdminComponent implements OnInit {
  private readonly eventosApi = inject(EventosService);
  private readonly api = inject(CertificadosRelatoriosService);
  private readonly inscricoesApi = inject(InscricoesService);
  private readonly participacoesApi = inject(ParticipacoesService);
  private readonly toast = inject(ToastService);

  readonly eventos = signal<Evento[]>([]);
  readonly eventoId = signal<number | null>(null);
  readonly relatorio = signal<RelatorioEvento | null>(null);
  readonly participantes = signal<ParticipanteEvento[]>([]);
  readonly salvando = signal(false);
  readonly nome = signal('');
  readonly email = signal('');
  readonly tipo = signal('PALESTRANTE');
  readonly funcao = signal('');

  ngOnInit(): void {
    this.eventosApi.listar().subscribe({
      next: lista => this.eventos.set([...lista].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))),
      error: e => this.toast.erro(mensagemDeErro(e, 'Não foi possível carregar os eventos.')),
    });
  }

  selecionar(id: number | null): void {
    this.eventoId.set(id);
    this.relatorio.set(null);
    if (id) this.atualizar(id);
  }

  cadastrar(): void {
    const id = this.eventoId();
    if (!id || !this.nome().trim() || !this.email().trim()) {
      this.toast.erro('Informe nome e e-mail do palestrante ou voluntário.');
      return;
    }
    this.salvando.set(true);
    this.api.cadastrar(id, { nome: this.nome().trim(), email: this.email().trim(), tipo: this.tipo(), funcao: this.funcao().trim() }).subscribe({
      next: () => {
        this.toast.sucesso('Participante cadastrado.');
        this.nome.set('');
        this.email.set('');
        this.funcao.set('');
        this.salvando.set(false);
        this.atualizar(id);
      },
      error: e => {
        this.toast.erro(mensagemDeErro(e, 'Não foi possível cadastrar.'));
        this.salvando.set(false);
      },
    });
  }

  certificadoExtra(p: ParticipanteEvento): void {
    const id = this.eventoId();
    if (!id) return;
    this.api.certificadoParticipante(id, p.id).subscribe({
      next: b => baixarArquivo(b, `certificado-${p.tipo.toLowerCase()}-${p.id}.pdf`),
      error: e => this.toast.erro(mensagemDeErro(e, 'Não foi possível emitir o certificado.')),
    });
  }

  exportar(r: RelatorioEvento): void {
    baixarCsv(`relatorio-evento-${r.eventoId}.csv`, [
      ['Sessão', 'Inscrições', 'Confirmadas', 'Presentes', 'Ausentes', 'Sem inscrição', 'EaD', 'Total de participantes'],
      ...r.sessoes.map(s => [s.sessaoTitulo, s.inscricoes, s.confirmadas, s.presentes, s.ausentes, s.semInscricao, s.ead, s.totalParticipantes]),
    ]);
  }

  /** Todos que participaram: inscritos presentes, presentes sem inscrição e alunos EaD. */
  exportarListaPresenca(r: RelatorioEvento): void {
    forkJoin({ inscricoes: this.inscricoesApi.doEvento(r.eventoId), participacoes: this.participacoesApi.doEvento(r.eventoId) }).subscribe({
      next: ({ inscricoes, participacoes }) => {
        const linhas: (string | number)[][] = [['Sessão', 'Nome', 'E-mail', 'Modalidade', 'Registrado em']];
        for (const i of inscricoes.filter(x => x.presente)) {
          linhas.push([i.sessaoTitulo, i.usuarioNome, i.usuarioEmail, 'Presencial (inscrito)', i.presenteEm ?? '']);
        }
        for (const p of participacoes) {
          linhas.push([p.sessaoTitulo, p.nome, p.email, ROTULO_MODALIDADE[p.modalidade], p.registradaEm]);
        }
        baixarCsv(`lista-presenca-evento-${r.eventoId}.csv`, linhas);
      },
      error: e => this.toast.erro(mensagemDeErro(e, 'Não foi possível gerar a lista de presença.')),
    });
  }

  private atualizar(id: number): void {
    this.api.relatorio(id).subscribe({
      next: r => {
        this.relatorio.set(r);
        this.participantes.set(r.participantes);
      },
      error: e => this.toast.erro(mensagemDeErro(e, 'Não foi possível carregar o relatório.')),
    });
  }
}
