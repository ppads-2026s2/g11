import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventosService } from '../../core/eventos.service';
import { InscricoesService } from '../../core/inscricoes.service';
import { Evento, Inscricao, Participacao, Sessao } from '../../core/models';
import { ParticipacoesService } from '../../core/participacoes.service';
import { CertificadosRelatoriosService } from '../../core/certificados-relatorios.service';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import {
  CLASSE_SITUACAO, ROTULO_MODALIDADE, ROTULO_SITUACAO, baixarArquivo, formatarPeriodo, localDaSessao, mensagemDeErro, normalizar,
} from '../../core/util';
import { forkJoin } from 'rxjs';

type FiltroStatus = 'ATIVAS' | 'CONFIRMADA' | 'EM_ESPERA' | 'CANCELADA' | 'TODAS';

@Component({
  selector: 'app-inscricoes-admin',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Organização</span>
          <h1>Inscrições</h1>
          <p class="muted">Ocupação, fila de espera, check-in dos inscritos e presença de não inscritos e alunos EaD.</p>
        </div>
      </header>

      <div class="card filters">
        <div class="field grow">
          <label for="evento">Evento</label>
          <select id="evento" (change)="escolherEvento(+$any($event.target).value || null)">
            <option value="">Selecione um evento</option>
            @for (e of eventos(); track e.id) {
              <option [value]="e.id" [selected]="eventoId() === e.id">{{ e.titulo }}</option>
            }
          </select>
        </div>
        @if (eventoId()) {
          <div class="field grow">
            <label for="sessao">Sessão</label>
            <select id="sessao" (change)="sessaoId.set(+$any($event.target).value || null)">
              <option value="">Todas as sessões</option>
              @for (s of sessoes(); track s.id) {
                <option [value]="s.id" [selected]="sessaoId() === s.id">{{ s.titulo }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="status">Situação</label>
            <select id="status" (change)="status.set($any($event.target).value)">
              <option value="ATIVAS">Ativas</option>
              <option value="CONFIRMADA">Confirmadas</option>
              <option value="EM_ESPERA">Em espera</option>
              <option value="CANCELADA">Canceladas</option>
              <option value="TODAS">Todas</option>
            </select>
          </div>
          <div class="field grow">
            <label for="busca">Participante</label>
            <input id="busca" type="search" placeholder="Nome ou e-mail"
                   [value]="busca()" (input)="busca.set($any($event.target).value)">
          </div>
        }
      </div>

      @if (!eventoId()) {
        <div class="empty">
          <h2>Escolha um evento</h2>
          <p>Selecione um evento para ver a ocupação das sessões e a lista de inscritos.</p>
        </div>
      } @else if (carregando()) {
        <div class="loading" aria-busy="true">Carregando inscrições…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">{{ erro() }}</div>
      } @else {
        <div class="stats">
          <div class="stat"><strong>{{ totais().confirmadas }}</strong><span>Confirmadas</span></div>
          <div class="stat"><strong>{{ totais().espera }}</strong><span>Em fila de espera</span></div>
          <div class="stat"><strong>{{ totais().vagas }}</strong><span>Vagas livres</span></div>
          <div class="stat"><strong>{{ totais().canceladas }}</strong><span>Cancelamentos</span></div>
        </div>

        <div class="card table-card">
          <div class="card-head"><h2>Ocupação por sessão</h2></div>
          @if (sessoes().length === 0) {
            <p class="muted">Este evento ainda não tem sessões.</p>
          } @else {
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Ocupação por sessão</caption>
                <thead>
                  <tr>
                    <th scope="col">Sessão</th>
                    <th scope="col">Período</th>
                    <th scope="col" class="num">Confirmados</th>
                    <th scope="col" class="num">Fila</th>
                    <th scope="col" class="num">Vagas</th>
                    <th scope="col"><span class="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of sessoes(); track s.id) {
                    <tr>
                      <td><strong>{{ s.titulo }}</strong><small>{{ local(s) }}</small></td>
                      <td>{{ periodo(s.inicio, s.fim) }}</td>
                      <td class="num">{{ s.inscritos }} / {{ s.capacidade }}</td>
                      <td class="num">{{ s.emEspera }}</td>
                      <td class="num">
                        @if (s.vagasDisponiveis > 0) { {{ s.vagasDisponiveis }} } @else { <span class="badge espera">Lotada</span> }
                      </td>
                      <td>
                        <div class="row-actions">
                          <button type="button" class="btn sm secondary" (click)="sessaoId.set(s.id)">Ver inscritos</button>
                          <a class="btn sm ghost" [routerLink]="['/admin/sessoes', s.id, 'editar']">Capacidade</a>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <h2 class="secao">
          {{ sessaoSelecionada()?.titulo ?? 'Todas as sessões' }} · {{ filtradas().length }} inscrição(ões)
          @if (sessaoId()) { <button type="button" class="btn sm ghost" (click)="sessaoId.set(null)">Ver todas</button> }
        </h2>

        @if (filtradas().length === 0) {
          <div class="empty"><p>Nenhuma inscrição com esses filtros.</p></div>
        } @else {
          <div class="card table-card">
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Inscritos</caption>
                <thead>
                  <tr>
                    <th scope="col">Participante</th>
                    <th scope="col">Sessão</th>
                    <th scope="col">Situação</th>
                    <th scope="col">Inscrito em</th>
                    <th scope="col">Presença</th>
                    <th scope="col"><span class="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (i of filtradas(); track i.id) {
                    <tr>
                      <td><strong>{{ i.usuarioNome }}</strong><small>{{ i.usuarioEmail }}</small></td>
                      <td>{{ i.sessaoTitulo }}</td>
                      <td>
                        <span [class]="'badge ' + classe[i.situacao]">{{ rotulo[i.situacao] }}</span>
                        @if (i.situacao === 'EM_ESPERA') { <small>Posição {{ i.posicaoFila }}</small> }
                      </td>
                      <td>{{ dataHora(i.criadaEm) }}</td>
                      <td>
                        @if (i.presente) {
                          <span class="badge sucesso">Presente</span>
                          @if (i.presenteEm) { <small>{{ dataHora(i.presenteEm) }}</small> }
                          <button type="button" class="link-btn" (click)="desfazerPresenca(i)">desfazer</button>
                        } @else if (i.status === 'CONFIRMADA') {
                          <span class="badge espera">Pendente</span>
                        } @else {
                          <span class="muted">—</span>
                        }
                      </td>
                      <td>
                        @if (i.status !== 'CANCELADA') {
                          <div class="row-actions">
                            @if (i.status === 'CONFIRMADA' && !i.presente) {
                              <button type="button" class="btn sm secondary" (click)="registrarPresenca(i)">Registrar presença</button>
                            }
                            @if (i.status === 'CONFIRMADA' && i.presente) {
                              <button type="button" class="btn sm secondary" (click)="emitirCertificado(i)">Certificado PDF</button>
                            }
                            <button type="button" class="btn sm danger" (click)="cancelar(i)">Cancelar</button>
                          </div>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <div class="card table-card secao-card">
          <div class="card-head">
            <h2>Presença sem inscrição e EaD · {{ participacoesFiltradas().length }}</h2>
            @if (sessaoSelecionada(); as s) {
              @if (s.eadHabilitado) {
                <button type="button" class="btn sm ghost" (click)="mostrarCodigo(s)">
                  {{ codigoEad() ? 'Código EaD: ' + codigoEad() : 'Mostrar código EaD' }}
                </button>
              }
            }
          </div>

          @if (sessaoSelecionada(); as s) {
            <form class="filters walkin" (submit)="$event.preventDefault(); registrarSemInscricao(s)">
              <div class="field grow">
                <label for="walkin-nome">Nome</label>
                <input id="walkin-nome" type="text" maxlength="150" [value]="novoNome()" (input)="novoNome.set($any($event.target).value)">
              </div>
              <div class="field grow">
                <label for="walkin-email">E-mail</label>
                <input id="walkin-email" type="email" maxlength="150" [value]="novoEmail()" (input)="novoEmail.set($any($event.target).value)">
              </div>
              <div class="field">
                <label for="walkin-doc">RA/documento <span class="muted">(opcional)</span></label>
                <input id="walkin-doc" type="text" maxlength="50" [value]="novoDocumento()" (input)="novoDocumento.set($any($event.target).value)">
              </div>
              <button type="submit" class="btn primary" [disabled]="registrando()">Registrar presença sem inscrição</button>
            </form>
          } @else {
            <p class="muted">Escolha uma sessão em “Ver inscritos” para registrar quem compareceu sem inscrição.</p>
          }

          @if (participacoesFiltradas().length) {
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Participações sem inscrição e EaD</caption>
                <thead>
                  <tr>
                    <th scope="col">Participante</th>
                    <th scope="col">Sessão</th>
                    <th scope="col">Modalidade</th>
                    <th scope="col">Registrada em</th>
                    <th scope="col"><span class="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of participacoesFiltradas(); track p.id) {
                    <tr>
                      <td><strong>{{ p.nome }}</strong><small>{{ p.email }}{{ p.documento ? ' · ' + p.documento : '' }}</small></td>
                      <td>{{ p.sessaoTitulo }}</td>
                      <td><span class="badge sucesso">{{ rotuloModalidade[p.modalidade] }}</span></td>
                      <td>{{ dataHora(p.registradaEm) }}</td>
                      <td>
                        <div class="row-actions">
                          <button type="button" class="btn sm secondary" (click)="certificadoParticipacao(p)">Certificado PDF</button>
                          <button type="button" class="btn sm danger" (click)="removerParticipacao(p)">Remover</button>
                        </div>
                      </td>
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
export class InscricoesAdminComponent implements OnInit {
  private readonly eventosApi = inject(EventosService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly inscricoesApi = inject(InscricoesService);
  private readonly toast = inject(ToastService);
  private readonly participacoesApi = inject(ParticipacoesService);
  private readonly certificadosApi = inject(CertificadosRelatoriosService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly periodo = formatarPeriodo;
  readonly local = localDaSessao;
  readonly rotulo = ROTULO_SITUACAO;
  readonly classe = CLASSE_SITUACAO;
  readonly rotuloModalidade = ROTULO_MODALIDADE;

  readonly participacoes = signal<Participacao[]>([]);
  readonly codigoEad = signal<string | null>(null);
  readonly novoNome = signal('');
  readonly novoEmail = signal('');
  readonly novoDocumento = signal('');
  readonly registrando = signal(false);

  readonly participacoesFiltradas = computed(() => {
    const sessao = this.sessaoId();
    return this.participacoes().filter(p => !sessao || p.sessaoId === sessao);
  });

  readonly eventos = signal<Evento[]>([]);
  readonly sessoes = signal<Sessao[]>([]);
  readonly inscricoes = signal<Inscricao[]>([]);
  readonly carregando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly eventoId = signal<number | null>(null);
  readonly sessaoId = signal<number | null>(null);
  readonly status = signal<FiltroStatus>('ATIVAS');
  readonly busca = signal('');

  readonly sessaoSelecionada = computed(() => this.sessoes().find(s => s.id === this.sessaoId()) ?? null);

  readonly totais = computed(() => {
    const sessoes = this.sessoes();
    return {
      confirmadas: sessoes.reduce((t, s) => t + s.inscritos, 0),
      espera: sessoes.reduce((t, s) => t + s.emEspera, 0),
      vagas: sessoes.reduce((t, s) => t + s.vagasDisponiveis, 0),
      canceladas: this.inscricoes().filter(i => i.status === 'CANCELADA').length,
    };
  });

  readonly filtradas = computed(() => {
    const sessao = this.sessaoId();
    const status = this.status();
    const termo = normalizar(this.busca());
    return this.inscricoes().filter(i => {
      if (sessao && i.sessaoId !== sessao) return false;
      if (status === 'ATIVAS' && i.status === 'CANCELADA') return false;
      if (status !== 'ATIVAS' && status !== 'TODAS' && i.status !== status) return false;
      return !termo || normalizar(`${i.usuarioNome} ${i.usuarioEmail}`).includes(termo);
    });
  });

  ngOnInit(): void {
    this.eventosApi.listar().subscribe({
      next: lista => this.eventos.set([...lista].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))),
      error: err => this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar os eventos.'))),
    });

    const params = this.route.snapshot.queryParamMap;
    const eventoId = Number(params.get('eventoId'));
    if (eventoId > 0) {
      const sessaoId = Number(params.get('sessaoId'));
      this.eventoId.set(eventoId);
      this.sessaoId.set(sessaoId > 0 ? sessaoId : null);
      this.carregar();
    }
  }

  escolherEvento(id: number | null): void {
    this.eventoId.set(id);
    this.sessaoId.set(null);
    this.router.navigate([], { queryParams: { eventoId: id }, replaceUrl: true });
    if (id) this.carregar();
  }

  dataHora(valor: string): string {
    return new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  emitirCertificado(i: Inscricao): void {
    this.inscricoesApi.certificadoAluno(i.eventoId, i.id).subscribe({
      next: blob => baixarArquivo(blob, `certificado-${i.usuarioNome}.pdf`),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível emitir o certificado.')),
    });
  }

  registrarPresenca(i: Inscricao): void {
    if (!confirm(`Registrar a presença de ${i.usuarioNome} em “${i.sessaoTitulo}”?`)) return;
    this.inscricoesApi.registrarPresenca(i.id).subscribe({
      next: () => {
        this.toast.sucesso('Presença registrada com sucesso.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível registrar a presença.')),
    });
  }

  desfazerPresenca(i: Inscricao): void {
    if (!confirm(`Desfazer a presença de ${i.usuarioNome}?`)) return;
    this.inscricoesApi.desfazerPresenca(i.id).subscribe({
      next: () => {
        this.toast.sucesso('Presença desfeita.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível desfazer a presença.')),
    });
  }

  mostrarCodigo(s: Sessao): void {
    this.sessoesApi.codigoEad(s.id).subscribe({
      next: r => this.codigoEad.set(r.codigo),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível obter o código EaD.')),
    });
  }

  registrarSemInscricao(s: Sessao): void {
    const nome = this.novoNome().trim();
    const email = this.novoEmail().trim();
    if (!nome || !email) {
      this.toast.erro('Informe o nome e o e-mail de quem compareceu sem inscrição.');
      return;
    }
    this.registrando.set(true);
    this.participacoesApi.registrarPresencial(s.id, { nome, email, documento: this.novoDocumento().trim() }).subscribe({
      next: () => {
        this.registrando.set(false);
        this.novoNome.set('');
        this.novoEmail.set('');
        this.novoDocumento.set('');
        this.toast.sucesso(`Presença de ${nome} registrada em “${s.titulo}”.`);
        this.carregar();
      },
      error: err => {
        this.registrando.set(false);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível registrar a presença.'));
      },
    });
  }

  certificadoParticipacao(p: Participacao): void {
    this.certificadosApi.certificadoParticipacao(p.id).subscribe({
      next: blob => baixarArquivo(blob, `certificado-${p.nome}.pdf`),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível emitir o certificado.')),
    });
  }

  removerParticipacao(p: Participacao): void {
    if (!confirm(`Remover a participação de ${p.nome} em “${p.sessaoTitulo}”?`)) return;
    this.participacoesApi.remover(p.id).subscribe({
      next: () => {
        this.toast.sucesso('Participação removida.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível remover a participação.')),
    });
  }

  cancelar(i: Inscricao): void {
    const aviso = i.status === 'CONFIRMADA' ? ' A vaga será repassada ao primeiro da fila de espera.' : '';
    if (!confirm(`Cancelar a inscrição de ${i.usuarioNome} em “${i.sessaoTitulo}”?${aviso}`)) return;
    this.inscricoesApi.cancelar(i.id).subscribe({
      next: () => {
        this.toast.sucesso('Inscrição cancelada.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível cancelar a inscrição.')),
    });
  }

  private carregar(): void {
    const eventoId = this.eventoId();
    if (!eventoId) return;
    this.carregando.set(true);
    this.erro.set(null);
    forkJoin({
      sessoes: this.sessoesApi.listar(eventoId),
      inscricoes: this.inscricoesApi.doEvento(eventoId),
      participacoes: this.participacoesApi.doEvento(eventoId),
    }).subscribe({
      next: r => {
        this.sessoes.set([...r.sessoes].sort((a, b) => a.inicio.localeCompare(b.inicio)));
        this.inscricoes.set(r.inscricoes);
        this.participacoes.set(r.participacoes);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar as inscrições.')));
        this.carregando.set(false);
      },
    });
  }
}
