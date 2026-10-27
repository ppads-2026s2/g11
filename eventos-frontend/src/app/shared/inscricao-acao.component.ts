import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Inscricao, Sessao } from '../core/models';
import { InscricoesService } from '../core/inscricoes.service';
import { ToastService } from '../core/toast.service';
import { mensagemDeErro } from '../core/util';

/**
 * Quadro de vagas da sessão + ação do participante: inscrever-se, entrar na fila,
 * cancelar a inscrição ou sair da fila. Emite `alterado` para a tela recarregar os dados.
 */
@Component({
  selector: 'app-inscricao-acao',
  template: `
    <div class="inscricao-acao">
      <p class="vagas" [class.lotada]="lotada()">
        @if (encerrada()) {
          Inscrições encerradas
        } @else if (lotada()) {
          Lotada · {{ sessao().emEspera }} na fila de espera
        } @else {
          {{ sessao().vagasDisponiveis }} de {{ sessao().capacidade }} vagas disponíveis
        }
      </p>

      @if (inscricao(); as i) {
        @if (i.status === 'CONFIRMADA') {
          <span class="badge confirmada">✓ Inscrição confirmada</span>
        } @else {
          <span class="badge espera">Na fila · posição {{ i.posicaoFila }}</span>
        }
        @if (!encerrada()) {
          <button type="button" class="btn sm danger" [disabled]="enviando()" (click)="cancelar(i)">
            {{ i.status === 'CONFIRMADA' ? 'Cancelar inscrição' : 'Sair da fila' }}
          </button>
        }
      } @else if (!encerrada()) {
        <button type="button" class="btn sm" [class.primary]="!lotada()" [class.secondary]="lotada()"
                [disabled]="enviando()" (click)="inscrever()">
          {{ lotada() ? 'Entrar na fila de espera' : 'Inscrever-se' }}
        </button>
      }
    </div>
  `,
})
export class InscricaoAcaoComponent {
  private readonly api = inject(InscricoesService);
  private readonly toast = inject(ToastService);

  readonly sessao = input.required<Sessao>();
  /** Inscrição ativa (confirmada ou em espera) do usuário nesta sessão, se houver. */
  readonly inscricao = input<Inscricao | null>(null);
  readonly alterado = output<void>();

  readonly enviando = signal(false);
  readonly lotada = computed(() => this.sessao().vagasDisponiveis <= 0);
  readonly encerrada = computed(() => new Date(this.sessao().inicio).getTime() <= Date.now());

  inscrever(): void {
    this.enviando.set(true);
    this.api.inscrever(this.sessao().id).subscribe({
      next: i => {
        this.enviando.set(false);
        this.toast.sucesso(i.status === 'CONFIRMADA'
          ? `Inscrição confirmada em “${i.sessaoTitulo}”.`
          : `Sessão lotada: você entrou na fila de espera (posição ${i.posicaoFila}).`);
        this.alterado.emit();
      },
      error: err => {
        this.enviando.set(false);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível realizar a inscrição.'));
        this.alterado.emit();
      },
    });
  }

  cancelar(i: Inscricao): void {
    const pergunta = i.status === 'CONFIRMADA'
      ? `Cancelar sua inscrição em “${i.sessaoTitulo}”? Sua vaga será liberada para a fila de espera.`
      : `Sair da fila de espera de “${i.sessaoTitulo}”?`;
    if (!confirm(pergunta)) return;

    this.enviando.set(true);
    this.api.cancelar(i.id).subscribe({
      next: () => {
        this.enviando.set(false);
        this.toast.sucesso(i.status === 'CONFIRMADA' ? 'Inscrição cancelada.' : 'Você saiu da fila de espera.');
        this.alterado.emit();
      },
      error: err => {
        this.enviando.set(false);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível cancelar a inscrição.'));
      },
    });
  }
}
