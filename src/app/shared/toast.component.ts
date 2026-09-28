import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    <div class="toast-region" role="status" aria-live="polite">
      @if (toast.aviso(); as aviso) {
        <div class="toast" [class.erro]="aviso.tipo === 'erro'">
          <span>{{ aviso.texto }}</span>
          <button type="button" class="toast-fechar" aria-label="Fechar aviso" (click)="toast.fechar()">×</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
