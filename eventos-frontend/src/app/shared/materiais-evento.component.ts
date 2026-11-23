import { Component, computed, inject, input } from '@angular/core';
import { MateriaisService } from '../core/materiais.service';
import { Material } from '../core/models';
import { ROTULO_TIPO_MATERIAL, tamanhoLegivel } from '../core/util';

/** Materiais publicados de um evento: galeria de fotos e lista de slides, documentos e links. */
@Component({
  selector: 'app-materiais-evento',
  template: `
    @if (materiais().length) {
      <h2 class="materiais-titulo">Materiais</h2>

      @if (fotos().length) {
        <div class="galeria">
          @for (m of fotos(); track m.id) {
            <a class="galeria-item" [href]="m.temArquivo ? api.urlArquivo(m.id) : m.url" target="_blank" rel="noopener noreferrer">
              <img [src]="m.temArquivo ? api.urlArquivo(m.id) : m.url" [alt]="m.titulo" loading="lazy">
              <span>{{ m.titulo }}</span>
            </a>
          }
        </div>
      }

      @if (outros().length) {
        <ul class="materiais-lista">
          @for (m of outros(); track m.id) {
            <li>
              <span class="category">{{ rotulo[m.tipo] }}</span>
              <div>
                <strong>{{ m.titulo }}</strong>
                @if (m.sessaoTitulo) { <small class="muted"> · {{ m.sessaoTitulo }}</small> }
                @if (m.descricao) { <p class="muted">{{ m.descricao }}</p> }
              </div>
              @if (m.temArquivo) {
                <a class="btn sm secondary" [href]="api.urlArquivo(m.id)" target="_blank" rel="noopener noreferrer">
                  Abrir ({{ tamanho(m.tamanho) }})
                </a>
              } @else {
                <a class="btn sm secondary" [href]="m.url" target="_blank" rel="noopener noreferrer">Abrir link</a>
              }
            </li>
          }
        </ul>
      }
    }
  `,
})
export class MateriaisEventoComponent {
  readonly api = inject(MateriaisService);
  readonly materiais = input.required<Material[]>();

  readonly rotulo = ROTULO_TIPO_MATERIAL;
  readonly tamanho = tamanhoLegivel;
  readonly fotos = computed(() => this.materiais().filter(m => m.tipo === 'FOTO'));
  readonly outros = computed(() => this.materiais().filter(m => m.tipo !== 'FOTO'));
}
