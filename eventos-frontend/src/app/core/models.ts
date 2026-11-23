/** Tipos espelhando os DTOs do backend (com.fci.eventos.dto). */

export type Role = 'ADMIN' | 'USUARIO';

export interface AuthResponse {
  token: string;
  nome: string;
  email: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
}

export interface Campus {
  id: number;
  nome: string;
  endereco: string | null;
}

export interface CampusRequest {
  nome: string;
  endereco: string;
}

export type TipoEspaco = 'AUDITORIO' | 'SALA' | 'LABORATORIO' | 'OUTRO';

/** campusId/tipo só são nulos em espaços cadastrados antes da organização por campus. */
export interface Espaco {
  id: number;
  nome: string;
  capacidade: number;
  tipo: TipoEspaco | null;
  campusId: number | null;
  campusNome: string | null;
  ativo: boolean;
}

export interface EspacoRequest {
  nome: string;
  capacidade: number;
  tipo: TipoEspaco;
  campusId: number;
}

/** Datas são LocalDateTime do Java: "2026-10-05T08:00:00" (sem fuso). */
export interface Evento {
  id: number;
  titulo: string;
  descricao: string | null;
  categoria: string;
  inicio: string;
  fim: string;
  /** Público estimado; as vagas são controladas em cada sessão. */
  capacidade: number;
  /** Campi das sessões do evento (o evento não tem local próprio). */
  campi: string[];
  totalSessoes: number;
}

export interface EventoRequest {
  titulo: string;
  descricao: string;
  categoria: string;
  inicio: string;
  fim: string;
  capacidade: number;
}

export interface Sessao {
  id: number;
  titulo: string;
  descricao: string | null;
  inicio: string;
  fim: string;
  capacidade: number;
  eventoId: number;
  eventoTitulo: string;
  espacoId: number;
  espacoNome: string;
  espacoTipo: TipoEspaco | null;
  campusId: number | null;
  campusNome: string | null;
  /** Link da transmissão da TV Mackenzie (YouTube), se houver. */
  transmissaoUrl: string | null;
  /** A sessão aceita validação de participação EaD por código. */
  eadHabilitado: boolean;
  /** Inscrições confirmadas, pessoas na fila de espera e vagas restantes. */
  inscritos: number;
  emEspera: number;
  vagasDisponiveis: number;
}

export interface SessaoRequest {
  titulo: string;
  descricao: string;
  inicio: string;
  fim: string;
  capacidade: number;
  eventoId: number;
  espacoId: number;
  transmissaoUrl: string;
  codigoEad: string;
}

export type StatusInscricao = 'CONFIRMADA' | 'EM_ESPERA' | 'CANCELADA';

/** Status gravado + estados derivados das datas (sessão já encerrada / já iniciada). */
export type SituacaoInscricao = StatusInscricao | 'CONCLUIDA' | 'FILA_ENCERRADA';

export interface Inscricao {
  id: number;
  status: StatusInscricao;
  situacao: SituacaoInscricao;
  /** 1 = próximo a ser promovido; null fora da fila. */
  posicaoFila: number | null;
  criadaEm: string;
  atualizadaEm: string;
  /** Indica se o participante já realizou o check-in. */
  presente: boolean;
  /** Data e hora em que a presença foi registrada; nulo enquanto pendente. */
  presenteEm: string | null;
  sessaoId: number;
  sessaoTitulo: string;
  sessaoInicio: string;
  sessaoFim: string;
  espacoNome: string;
  campusNome: string | null;
  eventoId: number;
  eventoTitulo: string;
  usuarioId: number;
  usuarioNome: string;
  usuarioEmail: string;
}

export type ModalidadeParticipacao = 'PRESENCIAL_SEM_INSCRICAO' | 'EAD_YOUTUBE';

/** Participação sem inscrição: presencial (registrada no dia) ou EaD pela TV Mackenzie. */
export interface Participacao {
  id: number;
  modalidade: ModalidadeParticipacao;
  nome: string;
  email: string;
  documento: string | null;
  usuarioId: number | null;
  registradaEm: string;
  sessaoId: number;
  sessaoTitulo: string;
  sessaoInicio: string;
  sessaoFim: string;
  espacoNome: string;
  campusNome: string | null;
  eventoId: number;
  eventoTitulo: string;
}

export type TipoMaterial = 'FOTO' | 'SLIDES' | 'VIDEO' | 'DOCUMENTO' | 'LINK' | 'OUTRO';

/** Material do evento: arquivo enviado (temArquivo) ou link externo (url). */
export interface Material {
  id: number;
  eventoId: number;
  sessaoId: number | null;
  sessaoTitulo: string | null;
  titulo: string;
  descricao: string | null;
  tipo: TipoMaterial;
  url: string | null;
  nomeArquivo: string | null;
  contentType: string | null;
  tamanho: number | null;
  temArquivo: boolean;
  publicado: boolean;
  criadoEm: string;
  publicadoEm: string | null;
}

export interface MaterialRequest {
  titulo: string;
  descricao: string;
  tipo: TipoMaterial;
  sessaoId: number | null;
  url: string;
  publicar: boolean;
}
