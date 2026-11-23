import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Participacao, Sessao } from '../core/models';
import { ParticipacoesService } from '../core/participacoes.service';
import { ToastService } from '../core/toast.service';
import { mensagemDeErro } from '../core/util';

/** Mesmo prazo do backend: a validação EaD fica aberta até 24 h após o fim da sessão. */
const HORAS_PARA_VALIDAR = 24;

/**
 * Link da transmissão da TV Mackenzie (YouTube) e validação da participação EaD: o aluno
 * informa o código exibido durante a live.
 */
@Component({
  selector: 'app-ead-validacao',
  template: `
    @if (sessao().transmissaoUrl || sessao().eadHabilitado) {
      <div class="ead-box">
        @if (sessao().transmissaoUrl; as url) {
          <a class="btn sm ghost" [href]="url" target="_blank" rel="noopener noreferrer">▶ Assistir na TV Mackenzie (YouTube)</a>
        }
        @if (sessao().eadHabilitado) {
          @if (validada()) {
            <span class="badge sucesso">✓ Participação EaD validada</span>
          } @else if (janela() === 'aberta') {
            <form class="ead-form" (submit)="$event.preventDefault(); validar()">
              <label class="sr-only" [attr.for]="'codigo-' + sessao().id">Código exibido na transmissão</label>
              <input [id]="'codigo-' + sessao().id" type="text" maxlength="20" autocomplete="off"
                     placeholder="Código da transmissão" [value]="codigo()" (input)="codigo.set($any($event.target).value)">
              <button type="submit" class="btn sm secondary" [disabled]="enviando()">Validar participação EaD</button>
            </form>
          } @else if (janela() === 'antes') {
            <small class="muted">Aluno EaD: assista à transmissão e valide com o código exibido na live (abre no início da sessão).</small>
          } @else {
            <small class="muted">Prazo de validação EaD encerrado.</small>
          }
        }
      </div>
    }
  `,
})
export class EadValidacaoComponent {
  private readonly api = inject(ParticipacoesService);
  private readonly toast = inject(ToastService);

  readonly sessao = input.required<Sessao>();
  /** Participação EaD já validada pelo usuário nesta sessão, se houver. */
  readonly validada = input<Participacao | null>(null);
  readonly alterado = output<void>();

  readonly codigo = signal('');
  readonly enviando = signal(false);

  readonly janela = computed<'antes' | 'aberta' | 'encerrada'>(() => {
    const agora = Date.now();
    if (agora < new Date(this.sessao().inicio).getTime()) return 'antes';
    const limite = new Date(this.sessao().fim).getTime() + HORAS_PARA_VALIDAR * 3600 * 1000;
    return agora <= limite ? 'aberta' : 'encerrada';
  });

  validar(): void {
    const codigo = this.codigo().trim();
    if (!codigo) {
      this.toast.erro('Informe o código exibido durante a transmissão da TV Mackenzie.');
      return;
    }
    this.enviando.set(true);
    this.api.validarEad(this.sessao().id, codigo).subscribe({
      next: () => {
        this.enviando.set(false);
        this.codigo.set('');
        this.toast.sucesso('Participação EaD validada!');
        this.alterado.emit();
      },
      error: err => {
        this.enviando.set(false);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível validar a participação.'));
      },
    });
  }
}
