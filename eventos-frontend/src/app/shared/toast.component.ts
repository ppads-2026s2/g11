import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast',
  host: { '(document:keydown.escape)': 'toast.fecharErro()' },
  template: `
    <div class="toast-region" role="status" aria-live="polite">
      @if (toast.aviso(); as aviso) {
        <div class="toast" [class.erro]="aviso.tipo === 'erro'">
          <span>{{ aviso.texto }}</span>
          <button type="button" class="toast-fechar" aria-label="Fechar aviso" (click)="toast.fechar()">×</button>
        </div>
      }
    </div>

    @if (toast.erroAberto(); as texto) {
      <div class="modal-fundo" (click)="toast.fecharErro()">
        <div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-titulo" aria-describedby="modal-texto"
             (click)="$event.stopPropagation()">
          <div class="modal-icone" aria-hidden="true">!</div>
          <h2 id="modal-titulo">Atenção</h2>
          <p id="modal-texto">{{ texto }}</p>
          <button #botaoOk type="button" class="btn primary" (click)="toast.fecharErro()">Entendi</button>
        </div>
      </div>
    }
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
  private readonly botaoOk = viewChild<ElementRef<HTMLButtonElement>>('botaoOk');

  constructor() {
    // Foco no botão para fechar com Enter/Espaço e anunciar o pop-up ao leitor de tela
    effect(() => this.botaoOk()?.nativeElement.focus());
  }
}
