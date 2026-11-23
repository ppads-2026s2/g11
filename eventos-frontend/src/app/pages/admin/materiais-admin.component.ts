import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventosService } from '../../core/eventos.service';
import { MateriaisService } from '../../core/materiais.service';
import { Evento, Material, Sessao, TipoMaterial } from '../../core/models';
import { SessoesService } from '../../core/sessoes.service';
import { ToastService } from '../../core/toast.service';
import {
  ROTULO_TIPO_MATERIAL, TIPOS_MATERIAL, aplicarErrosDoServidor, baixarArquivo, erroDoCampo, mensagemDeErro, tamanhoLegivel,
} from '../../core/util';

const TAMANHO_MAXIMO = 4 * 1024 * 1024;

@Component({
  selector: 'app-materiais-admin',
  imports: [ReactiveFormsModule],
  template: `
    <section class="page">
      <header class="page-head">
        <div>
          <span class="eyebrow">Organização</span>
          <h1>Materiais</h1>
          <p class="muted">Envie fotos, slides e documentos (ou links) de cada evento e publique quando estiverem prontos.</p>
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
      </div>

      @if (!eventoId()) {
        <div class="empty">
          <h2>Escolha um evento</h2>
          <p>Os materiais publicados aparecem na página do evento para os participantes.</p>
        </div>
      } @else {
        <form class="card form-card" [formGroup]="form" (ngSubmit)="enviar()" novalidate>
          <h2>Novo material</h2>
          <div class="form-grid">
            <div class="field">
              <label for="titulo">Título</label>
              <input id="titulo" type="text" formControlName="titulo" maxlength="150" [attr.aria-invalid]="!!erroCampo(form.controls.titulo)">
              @if (erroCampo(form.controls.titulo); as msg) { <small class="field-error">{{ msg }}</small> }
            </div>
            <div class="field">
              <label for="tipo">Tipo</label>
              <select id="tipo" formControlName="tipo">
                @for (t of tipos; track t) { <option [ngValue]="t">{{ rotulo[t] }}</option> }
              </select>
            </div>
            <div class="field">
              <label for="sessao">Sessão <span class="muted">(opcional)</span></label>
              <select id="sessao" formControlName="sessaoId">
                <option [ngValue]="null">Evento inteiro</option>
                @for (s of sessoes(); track s.id) { <option [ngValue]="s.id">{{ s.titulo }}</option> }
              </select>
            </div>
            <div class="field">
              <label for="origem">Origem</label>
              <select id="origem" formControlName="origem">
                <option value="ARQUIVO">Enviar arquivo (até 4 MB)</option>
                <option value="LINK">Link externo (YouTube, Drive…)</option>
              </select>
            </div>
            @if (form.controls.origem.value === 'ARQUIVO') {
              <div class="field span2">
                <label for="arquivo">Arquivo</label>
                <input id="arquivo" type="file" (change)="escolherArquivo($any($event.target).files)"
                       accept="image/*,.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.txt,.mp4">
                <small class="hint">
                  @if (arquivo(); as a) { {{ a.name }} · {{ tamanho(a.size) }} } @else { Imagens, PDF, apresentações, documentos, planilhas, ZIP ou MP4. }
                </small>
              </div>
            } @else {
              <div class="field span2">
                <label for="url">Link</label>
                <input id="url" type="url" formControlName="url" placeholder="https://…" [attr.aria-invalid]="!!erroCampo(form.controls.url)">
                @if (erroCampo(form.controls.url); as msg) { <small class="field-error">{{ msg }}</small> }
              </div>
            }
            <div class="field span2">
              <label for="descricao">Descrição <span class="muted">(opcional)</span></label>
              <textarea id="descricao" rows="2" formControlName="descricao" maxlength="1000"></textarea>
            </div>
          </div>
          <label class="check"><input type="checkbox" formControlName="publicar"> Publicar agora</label>
          <div class="form-actions">
            <button type="submit" class="btn primary" [disabled]="enviando()">{{ enviando() ? 'Enviando…' : 'Adicionar material' }}</button>
          </div>
        </form>

        @if (carregando()) {
          <div class="loading" aria-busy="true">Carregando materiais…</div>
        } @else if (materiais().length === 0) {
          <div class="empty"><p>Nenhum material cadastrado para este evento.</p></div>
        } @else {
          <p class="muted contagem">{{ publicados() }} de {{ materiais().length }} publicado(s)</p>
          <div class="card table-card">
            <div class="table-wrap">
              <table>
                <caption class="sr-only">Materiais do evento</caption>
                <thead>
                  <tr>
                    <th scope="col">Material</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Sessão</th>
                    <th scope="col">Situação</th>
                    <th scope="col"><span class="sr-only">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  @for (m of materiais(); track m.id) {
                    <tr>
                      <td>
                        <strong>{{ m.titulo }}</strong>
                        <small>{{ m.temArquivo ? m.nomeArquivo + ' · ' + tamanho(m.tamanho) : m.url }}</small>
                      </td>
                      <td>{{ rotulo[m.tipo] }}</td>
                      <td>{{ m.sessaoTitulo ?? 'Evento inteiro' }}</td>
                      <td>
                        <span [class]="'badge ' + (m.publicado ? 'sucesso' : 'inativo')">{{ m.publicado ? 'Publicado' : 'Rascunho' }}</span>
                      </td>
                      <td>
                        <div class="row-actions">
                          @if (m.temArquivo) {
                            <button type="button" class="btn sm ghost" (click)="abrir(m)">Abrir</button>
                          } @else {
                            <a class="btn sm ghost" [href]="m.url" target="_blank" rel="noopener noreferrer">Abrir</a>
                          }
                          <button type="button" class="btn sm secondary" (click)="alternarPublicacao(m)">
                            {{ m.publicado ? 'Despublicar' : 'Publicar' }}
                          </button>
                          <button type="button" class="btn sm danger" (click)="excluir(m)">Excluir</button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </section>
  `,
})
export class MateriaisAdminComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(MateriaisService);
  private readonly eventosApi = inject(EventosService);
  private readonly sessoesApi = inject(SessoesService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly erroCampo = erroDoCampo;
  readonly rotulo = ROTULO_TIPO_MATERIAL;
  readonly tipos = TIPOS_MATERIAL;
  readonly tamanho = tamanhoLegivel;

  readonly eventos = signal<Evento[]>([]);
  readonly sessoes = signal<Sessao[]>([]);
  readonly materiais = signal<Material[]>([]);
  readonly eventoId = signal<number | null>(null);
  readonly arquivo = signal<File | null>(null);
  readonly carregando = signal(false);
  readonly enviando = signal(false);

  readonly publicados = computed(() => this.materiais().filter(m => m.publicado).length);

  readonly form = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    tipo: ['FOTO' as TipoMaterial],
    sessaoId: [null as number | null],
    origem: ['ARQUIVO' as 'ARQUIVO' | 'LINK'],
    url: ['', [Validators.pattern(/^$|^https?:\/\/\S+$/)]],
    descricao: ['', Validators.maxLength(1000)],
    publicar: [true],
  });

  ngOnInit(): void {
    this.eventosApi.listar().subscribe({
      next: lista => this.eventos.set([...lista].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar os eventos.')),
    });
    const eventoId = Number(this.route.snapshot.queryParamMap.get('eventoId'));
    if (eventoId > 0) this.escolherEvento(eventoId);
  }

  escolherEvento(id: number | null): void {
    this.eventoId.set(id);
    this.router.navigate([], { queryParams: { eventoId: id }, replaceUrl: true });
    if (id) this.carregar();
  }

  escolherArquivo(arquivos: FileList | null): void {
    const arquivo = arquivos?.[0] ?? null;
    if (arquivo && arquivo.size > TAMANHO_MAXIMO) {
      this.toast.erro(`“${arquivo.name}” tem ${tamanhoLegivel(arquivo.size)}. O limite é 4 MB.`);
      this.arquivo.set(null);
      return;
    }
    this.arquivo.set(arquivo);
    if (arquivo && !this.form.controls.titulo.value) {
      this.form.patchValue({ titulo: arquivo.name.replace(/\.[^.]+$/, '') });
    }
  }

  enviar(): void {
    const v = this.form.getRawValue();
    const eventoId = this.eventoId();
    if (!eventoId) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.erro('Preencha corretamente os campos destacados.');
      return;
    }
    if (v.origem === 'ARQUIVO' && !this.arquivo()) {
      this.toast.erro('Escolha o arquivo a ser enviado.');
      return;
    }
    if (v.origem === 'LINK' && !v.url.trim()) {
      this.toast.erro('Informe o link do material.');
      return;
    }

    this.enviando.set(true);
    const dados = {
      titulo: v.titulo.trim(),
      descricao: v.descricao.trim(),
      tipo: v.origem === 'LINK' && v.tipo === 'FOTO' ? 'LINK' as TipoMaterial : v.tipo,
      sessaoId: v.sessaoId,
      url: v.origem === 'LINK' ? v.url.trim() : '',
      publicar: v.publicar,
    };
    this.api.criar(eventoId, dados, v.origem === 'ARQUIVO' ? this.arquivo() : null).subscribe({
      next: () => {
        this.enviando.set(false);
        this.toast.sucesso(v.publicar ? 'Material publicado.' : 'Material salvo como rascunho.');
        this.form.reset({ tipo: v.tipo, origem: v.origem, publicar: true, sessaoId: v.sessaoId });
        this.arquivo.set(null);
        this.carregar();
      },
      error: err => {
        this.enviando.set(false);
        aplicarErrosDoServidor(this.form, err);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível enviar o material.'));
      },
    });
  }

  abrir(m: Material): void {
    this.api.baixar(m.id).subscribe({
      next: blob => baixarArquivo(blob, m.nomeArquivo ?? `material-${m.id}`),
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível abrir o arquivo.')),
    });
  }

  alternarPublicacao(m: Material): void {
    this.api.alterarPublicacao(m.id, !m.publicado).subscribe({
      next: () => {
        this.toast.sucesso(m.publicado ? 'Material despublicado.' : 'Material publicado.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível alterar a publicação.')),
    });
  }

  excluir(m: Material): void {
    if (!confirm(`Excluir “${m.titulo}”? Esta ação não pode ser desfeita.`)) return;
    this.api.excluir(m.id).subscribe({
      next: () => {
        this.toast.sucesso('Material excluído.');
        this.carregar();
      },
      error: err => this.toast.erro(mensagemDeErro(err, 'Não foi possível excluir o material.')),
    });
  }

  private carregar(): void {
    const eventoId = this.eventoId();
    if (!eventoId) return;
    this.carregando.set(true);
    forkJoin({ materiais: this.api.listar(eventoId), sessoes: this.sessoesApi.listar(eventoId) }).subscribe({
      next: r => {
        this.materiais.set(r.materiais);
        this.sessoes.set([...r.sessoes].sort((a, b) => a.inicio.localeCompare(b.inicio)));
        this.carregando.set(false);
      },
      error: err => {
        this.carregando.set(false);
        this.toast.erro(mensagemDeErro(err, 'Não foi possível carregar os materiais.'));
      },
    });
  }
}
