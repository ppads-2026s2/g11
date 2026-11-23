import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InscricoesService } from '../../core/inscricoes.service';
import { Inscricao, Participacao } from '../../core/models';
import { ParticipacoesService } from '../../core/participacoes.service';
import { CertificadosRelatoriosService } from '../../core/certificados-relatorios.service';
import { ToastService } from '../../core/toast.service';
import {
  CLASSE_SITUACAO, ROTULO_MODALIDADE, ROTULO_SITUACAO, baixarArquivo, formatarPeriodo, localDaSessao, mensagemDeErro,
} from '../../core/util';

type Aba = 'proximas' | 'historico';

@Component({
  selector: 'app-minhas-inscricoes',
  imports: [RouterLink],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Participante</span>
          <h1>Minhas inscrições</h1>
          <p class="muted">Acompanhe suas vagas confirmadas, sua posição nas filas de espera e o histórico.</p>
        </div>
        <div class="actions">
          <a class="btn primary" routerLink="/sessoes">Encontrar sessões</a>
        </div>
      </header>

      <div class="stats">
        <div class="stat"><strong>{{ total('CONFIRMADA') }}</strong><span>Confirmadas</span></div>
        <div class="stat"><strong>{{ total('EM_ESPERA') }}</strong><span>Em fila de espera</span></div>
        <div class="stat"><strong>{{ total('CONCLUIDA') }}</strong><span>Concluídas</span></div>
      </div>

      <div class="chips" role="tablist" aria-label="Filtrar inscrições">
        <button type="button" role="tab" class="chip" [class.ativo]="aba() === 'proximas'"
                [attr.aria-selected]="aba() === 'proximas'" (click)="aba.set('proximas')">
          Ativas ({{ ativas().length }})
        </button>
        <button type="button" role="tab" class="chip" [class.ativo]="aba() === 'historico'"
                [attr.aria-selected]="aba() === 'historico'" (click)="aba.set('historico')">
          Histórico ({{ historico().length }})
        </button>
      </div>

      @if (carregando()) {
        <div class="loading" aria-busy="true">Carregando inscrições…</div>
      } @else if (erro()) {
        <div class="alert erro" role="alert">
          <span>{{ erro() }}</span>
          <button type="button" class="btn sm" (click)="carregar()">Tentar novamente</button>
        </div>
      } @else if (lista().length === 0) {
        <div class="empty">
          @if (aba() === 'proximas') {
            <h2>Você não tem inscrições ativas</h2>
            <p>Explore a <a routerLink="/sessoes">programação</a> e reserve sua vaga.</p>
          } @else {
            <h2>Nenhuma inscrição no histórico</h2>
            <p>Inscrições canceladas e concluídas aparecem aqui.</p>
          }
        </div>
      } @else {
        <div class="card table-card">
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Minhas inscrições</caption>
              <thead>
                <tr>
                  <th scope="col">Sessão</th>
                  <th scope="col">Quando</th>
                  <th scope="col">Local</th>
                  <th scope="col">Situação</th>
                  <th scope="col"><span class="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                @for (i of lista(); track i.id) {
                  <tr>
                    <td>
                      <strong>{{ i.sessaoTitulo }}</strong>
                      <small><a [routerLink]="['/eventos', i.eventoId]">{{ i.eventoTitulo }}</a></small>
                    </td>
                    <td>{{ periodo(i.sessaoInicio, i.sessaoFim) }}</td>
                    <td>{{ local(i) }}</td>
                    <td>
                      <span [class]="'badge ' + classe[i.situacao]">{{ rotulo[i.situacao] }}</span>
                      @if (i.situacao === 'EM_ESPERA') { <small>Posição {{ i.posicaoFila }} na fila</small> }
                      @if (i.presente) { <small class="presenca-ok">✓ Presença registrada</small> }
                    </td>
                    <td>
                      <div class="row-actions">
                        @if (i.presente) {
                          <button type="button" class="btn sm secondary" (click)="certificadoInscricao(i)">Certificado</button>
                        } @else if (i.situacao === 'CONFIRMADA' || i.situacao === 'EM_ESPERA') {
                          <button type="button" class="btn sm danger" [disabled]="cancelando() === i.id" (click)="cancelar(i)">
                            {{ i.situacao === 'CONFIRMADA' ? 'Cancelar' : 'Sair da fila' }}
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (participacoes().length) {
        <div class="card table-card secao-card">
          <div class="card-head"><h2>Participações EaD e sem inscrição</h2></div>
          <div class="table-wrap">
            <table>
              <caption class="sr-only">Participações registradas sem inscrição</caption>
              <thead>
                <tr>
                  <th scope="col">Sessão</th>
                  <th scope="col">Quando</th>
                  <th scope="col">Modalidade</th>
                  <th scope="col">Registrada em</th>
                  <th scope="col"><span class="sr-only">Certificado</span></th>
                </tr>
              </thead>
              <tbody>
                @for (p of participacoes(); track p.id) {
                  <tr>
                    <td><strong>{{ p.sessaoTitulo }}</strong><small><a [routerLink]="['/eventos', p.eventoId]">{{ p.eventoTitulo }}</a></small></td>
                    <td>{{ periodo(p.sessaoInicio, p.sessaoFim) }}</td>
                    <td><span class="badge sucesso">{{ rotuloModalidade[p.modalidade] }}</span></td>
                    <td>{{ dataHora(p.registradaEm) }}</td>
                    <td><div class="row-actions"><button type="button" class="btn sm secondary" (click)="certificadoParticipacao(p)">Certificado</button></div></td>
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
export class MinhasInscricoesComponent implements OnInit {
  private readonly api = inject(InscricoesService);
  private readonly toast = inject(ToastService);

  readonly periodo = formatarPeriodo;
  readonly rotuloModalidade = ROTULO_MODALIDADE;
  private readonly participacoesApi = inject(ParticipacoesService);
  private readonly certificadosApi = inject(CertificadosRelatoriosService);
  readonly participacoes = signal<Participacao[]>([]);
  readonly local = localDaSessao;
  readonly rotulo = ROTULO_SITUACAO;
  readonly classe = CLASSE_SITUACAO;

  readonly inscricoes = signal<Inscricao[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal<string | null>(null);
  readonly cancelando = signal<number | null>(null);
  readonly aba = signal<Aba>('proximas');

  readonly ativas = computed(() => this.inscricoes()
    .filter(i => i.situacao === 'CONFIRMADA' || i.situacao === 'EM_ESPERA')
    .sort((a, b) => a.sessaoInicio.localeCompare(b.sessaoInicio)));

  readonly historico = computed(() => this.inscricoes()
    .filter(i => i.situacao !== 'CONFIRMADA' && i.situacao !== 'EM_ESPERA')
    .sort((a, b) => b.sessaoInicio.localeCompare(a.sessaoInicio)));

  readonly lista = computed(() => (this.aba() === 'proximas' ? this.ativas() : this.historico()));

  ngOnInit(): void {
    this.carregar();
  }

  total(situacao: string): number {
    return this.inscricoes().filter(i => i.situacao === situacao).length;
  }

  certificadoInscricao(i: Inscricao): void {
    this.certificadosApi.certificadoInscricao(i.id).subscribe({
      next: blob => baixarArquivo(blob, `certificado-${i.sessaoTitulo}.pdf`),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível emitir o certificado.')),
    });
  }

  certificadoParticipacao(p: Participacao): void {
    this.certificadosApi.certificadoParticipacao(p.id).subscribe({
      next: blob => baixarArquivo(blob, `certificado-${p.sessaoTitulo}.pdf`),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível emitir o certificado.')),
    });
  }

  dataHora(valor: string): string {
    return new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.participacoesApi.minhas().subscribe({ next: lista => this.participacoes.set(lista) });
    this.api.minhas().subscribe({
      next: lista => {
        this.inscricoes.set(lista);
        this.carregando.set(false);
      },
      error: err => {
        this.erro.set(this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar suas inscrições.')));
        this.carregando.set(false);
      },
    });
  }

  cancelar(i: Inscricao): void {
    const pergunta = i.status === 'CONFIRMADA'
      ? `Cancelar sua inscrição em “${i.sessaoTitulo}”? Sua vaga será liberada para a fila de espera.`
      : `Sair da fila de espera de “${i.sessaoTitulo}”?`;
    if (!confirm(pergunta)) return;

    this.cancelando.set(i.id);
    this.api.cancelar(i.id).subscribe({
      next: () => {
        this.cancelando.set(null);
        this.toast.sucesso(i.status === 'CONFIRMADA' ? 'Inscrição cancelada.' : 'Você saiu da fila de espera.');
        this.carregar();
      },
      error: err => {
        this.cancelando.set(null);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível cancelar a inscrição.'));
      },
    });
  }
}
