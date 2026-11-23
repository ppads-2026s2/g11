import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup, ValidatorFn } from '@angular/forms';
import { SituacaoInscricao, TipoEspaco, TipoMaterial } from './models';

/* ------------------------------------------------------------------ */
/* Erros da API                                                        */
/* ------------------------------------------------------------------ */

/**
 * O backend responde {"erro": "..."} (404/409/401) ou um mapa
 * {campo: "mensagem"} (400 de validação).
 */
export function mensagemDeErro(err: unknown, padrao = 'Não foi possível concluir a operação.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.';
    }
    const corpo: unknown = err.error;
    if (corpo && typeof corpo === 'object') {
      const mapa = corpo as Record<string, unknown>;
      if (typeof mapa['erro'] === 'string') return mapa['erro'];
      const textos = Object.values(mapa).filter((v): v is string => typeof v === 'string');
      if (textos.length) return textos.join(' ');
    }
    if (err.status === 403) return 'Você não tem permissão para realizar esta ação.';
    if (err.status === 401) return 'Sessão expirada. Entre novamente.';
    if (err.status >= 500) return 'Erro interno no servidor. Tente novamente em instantes.';
  }
  return padrao;
}

/** Copia os erros de validação (400) do backend para os campos do formulário. */
export function aplicarErrosDoServidor(form: FormGroup, err: unknown): boolean {
  if (!(err instanceof HttpErrorResponse) || err.status !== 400) return false;
  if (!err.error || typeof err.error !== 'object') return false;

  let aplicou = false;
  for (const [campo, msg] of Object.entries(err.error as Record<string, unknown>)) {
    const controle = form.get(campo);
    if (controle && typeof msg === 'string') {
      controle.setErrors({ servidor: msg });
      controle.markAsTouched();
      aplicou = true;
    }
  }
  return aplicou;
}

/* ------------------------------------------------------------------ */
/* Formulários                                                         */
/* ------------------------------------------------------------------ */

/** Mensagem de erro do campo (somente depois de tocado). */
export function erroDoCampo(c: AbstractControl | null): string | null {
  if (!c || !c.touched || !c.errors) return null;
  const e = c.errors;
  if (e['servidor']) return String(e['servidor']);
  if (e['required']) return 'Campo obrigatório.';
  if (e['email']) return 'E-mail inválido.';
  if (e['minlength']) return `Mínimo de ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `Máximo de ${e['maxlength'].requiredLength} caracteres.`;
  if (e['min']) return `O valor mínimo é ${e['min'].min}.`;
  if (e['max']) return `O valor máximo é ${e['max'].max} (capacidade do espaço).`;
  return 'Valor inválido.';
}

/** Validador de grupo: campo `fim` deve ser posterior a `inicio`. */
export const fimDepoisDoInicio: ValidatorFn = group => {
  const inicio = group.get('inicio')?.value as string | null;
  const fim = group.get('fim')?.value as string | null;
  if (inicio && fim && new Date(fim).getTime() <= new Date(inicio).getTime()) {
    return { fimAntesDoInicio: true };
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* Datas                                                               */
/* ------------------------------------------------------------------ */

/** "2026-10-05T08:00:00" -> "2026-10-05T08:00" (valor de <input type="datetime-local">). */
export function paraInputLocal(valor: string | null | undefined): string {
  return valor ? valor.slice(0, 16) : '';
}

/** "2026-10-05T08:00" -> "2026-10-05T08:00:00" (formato LocalDateTime do backend). */
export function deInputLocal(valor: string): string {
  return valor.length === 16 ? `${valor}:00` : valor;
}

const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** "05/10/2026, 08:00 – 10:30" ou "05/10/2026 08:00 → 09/10/2026 18:00". */
export function formatarPeriodo(inicio: string, fim: string): string {
  const a = new Date(inicio);
  const b = new Date(fim);
  if (a.toDateString() === b.toDateString()) {
    return `${fmtData.format(a)}, ${fmtHora.format(a)} – ${fmtHora.format(b)}`;
  }
  return `${fmtData.format(a)} ${fmtHora.format(a)} → ${fmtData.format(b)} ${fmtHora.format(b)}`;
}

type Instante = string | Date;

/** Dois intervalos se sobrepõem? (mesma regra das queries do backend: ini < fim && fim > ini) */
export function sobrepoe(aIni: Instante, aFim: Instante, bIni: Instante, bFim: Instante): boolean {
  return new Date(aIni).getTime() < new Date(bFim).getTime()
      && new Date(aFim).getTime() > new Date(bIni).getTime();
}

/* ------------------------------------------------------------------ */
/* Estado do evento (derivado das datas — o backend não tem "status")  */
/* ------------------------------------------------------------------ */

export type EstadoEvento = 'proximo' | 'andamento' | 'realizado';

export const ROTULO_ESTADO: Record<EstadoEvento, string> = {
  proximo: 'Em breve',
  andamento: 'Acontecendo agora',
  realizado: 'Realizado',
};

export function estadoDoEvento(e: { inicio: string; fim: string }, agora = new Date()): EstadoEvento {
  if (agora.getTime() < new Date(e.inicio).getTime()) return 'proximo';
  if (agora.getTime() <= new Date(e.fim).getTime()) return 'andamento';
  return 'realizado';
}

/* ------------------------------------------------------------------ */
/* Locais                                                              */
/* ------------------------------------------------------------------ */

export const TIPOS_ESPACO: TipoEspaco[] = ['AUDITORIO', 'SALA', 'LABORATORIO', 'OUTRO'];

export const ROTULO_TIPO_ESPACO: Record<TipoEspaco, string> = {
  AUDITORIO: 'Auditório',
  SALA: 'Sala',
  LABORATORIO: 'Laboratório',
  OUTRO: 'Outro',
};

/** "Sala 101 · Campus Higienópolis" (espaços antigos podem não ter campus). */
export function localDaSessao(s: { espacoNome: string; campusNome: string | null }): string {
  return s.campusNome ? `${s.espacoNome} · ${s.campusNome}` : s.espacoNome;
}

/** Locais de um evento a partir dos campi de suas sessões. */
export function locaisDoEvento(e: { campi: string[]; totalSessoes: number }): string {
  if (e.campi.length) return e.campi.join(', ');
  return e.totalSessoes ? 'Local definido por sessão' : 'Sem sessões ainda';
}

/* ------------------------------------------------------------------ */
/* Inscrições                                                          */
/* ------------------------------------------------------------------ */

export const ROTULO_SITUACAO: Record<SituacaoInscricao, string> = {
  CONFIRMADA: 'Confirmada',
  EM_ESPERA: 'Em espera',
  CANCELADA: 'Cancelada',
  CONCLUIDA: 'Concluída',
  FILA_ENCERRADA: 'Fila encerrada',
};

/** Classe do .badge para cada situação. */
export const CLASSE_SITUACAO: Record<SituacaoInscricao, string> = {
  CONFIRMADA: 'confirmada',
  EM_ESPERA: 'espera',
  CANCELADA: 'cancelada',
  CONCLUIDA: 'realizado',
  FILA_ENCERRADA: 'cancelada',
};

/** Inscrição que ainda ocupa vaga ou lugar na fila. */
export function inscricaoAtiva(i: { status: string }): boolean {
  return i.status === 'CONFIRMADA' || i.status === 'EM_ESPERA';
}

export const ROTULO_MODALIDADE: Record<string, string> = {
  PRESENCIAL_SEM_INSCRICAO: 'Presencial (sem inscrição)',
  EAD_YOUTUBE: 'EaD · TV Mackenzie',
};

/* ------------------------------------------------------------------ */
/* Materiais e arquivos                                                */
/* ------------------------------------------------------------------ */

export const TIPOS_MATERIAL: TipoMaterial[] = ['FOTO', 'SLIDES', 'VIDEO', 'DOCUMENTO', 'LINK', 'OUTRO'];

export const ROTULO_TIPO_MATERIAL: Record<TipoMaterial, string> = {
  FOTO: 'Foto',
  SLIDES: 'Slides',
  VIDEO: 'Vídeo',
  DOCUMENTO: 'Documento',
  LINK: 'Link',
  OUTRO: 'Outro',
};

export function tamanhoLegivel(bytes: number | null | undefined): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/** Faz o navegador salvar um arquivo recebido da API (PDF, CSV...). */
export function baixarArquivo(blob: Blob, nome: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** CSV com ";" e BOM, que o Excel em português abre corretamente. */
export function baixarCsv(nome: string, linhas: (string | number)[][]): void {
  const csv = '\uFEFF' + linhas.map(l => l.map(v => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\r\n');
  baixarArquivo(new Blob([csv], { type: 'text/csv;charset=utf-8' }), nome);
}

/* ------------------------------------------------------------------ */
/* Texto                                                               */
/* ------------------------------------------------------------------ */

/** Minúsculas e sem acentos, para buscas. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function unicos(valores: string[]): string[] {
  return [...new Set(valores.map(v => v.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
