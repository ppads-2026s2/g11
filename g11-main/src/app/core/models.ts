/** Tipos espelhando os DTOs do backend (com.fci.eventos.dto). */

export type Role = 'ADMIN' | 'ORGANIZADOR' | 'USUARIO';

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

export interface Espaco {
  id: number;
  nome: string;
  capacidade: number;
  localizacao: string;
  ativo: boolean;
}

export interface EspacoRequest {
  nome: string;
  capacidade: number;
  localizacao: string;
}

/** Datas são LocalDateTime do Java: "2026-10-05T08:00:00" (sem fuso). */
export interface Evento {
  id: number;
  titulo: string;
  descricao: string | null;
  categoria: string;
  inicio: string;
  fim: string;
  capacidade: number;
  espacoId: number;
  espacoNome: string;
}

export interface EventoRequest {
  titulo: string;
  descricao: string;
  categoria: string;
  inicio: string;
  fim: string;
  capacidade: number;
  espacoId: number;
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
}

export interface SessaoRequest {
  titulo: string;
  descricao: string;
  inicio: string;
  fim: string;
  capacidade: number;
  eventoId: number;
  espacoId: number;
}

export interface Inscricao {
  id: number; sessaoId: number; sessaoTitulo: string; eventoId: number; eventoTitulo: string;
  espacoNome: string; inicio: string; fim: string; status: 'CONFIRMADA' | 'FILA_ESPERA' | 'CANCELADA';
  criadaEm: string; participanteNome: string; participanteEmail: string;
}
