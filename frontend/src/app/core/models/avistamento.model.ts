export type StatusAvistamento = 'PENDENTE' | 'APROVADO' | 'REJEITADO';

export const LABEL_STATUS: Record<StatusAvistamento, string> = {
  PENDENTE: 'Pendente',
  APROVADO: 'Aprovado',
  REJEITADO: 'Rejeitado',
};

// Classes Tailwind equivalentes às do React, usadas no template
export const COR_STATUS: Record<StatusAvistamento, string> = {
  PENDENTE: 'text-amber-600',
  APROVADO: 'text-emerald-600',
  REJEITADO: 'text-red-600',
};

export interface AvistamentoRequest {
  especieId: number;
  regiaoId: number;
  latitude: number;
  longitude: number;
  descricao: string;
  dataHora: string;
}

export interface AvistamentoResponse {
  id: number;
  usuarioNome: string;
  especieNomePopular: string;
  regiaoNome: string;
  regiaoCidade: string;
  latitude: number;
  longitude: number;
  descricao: string | null;
  dataHora: string;
  status: StatusAvistamento;
  notaValidacao: string | null;
  usuarioEmail: string;
  especieId: number;
  regiaoId: number;
}

export interface ValidacaoRequest {
  status: StatusAvistamento;
  notaValidacao?: string | null;
}

export interface FiltroAvistamento {
  especieId?: number;
  regiaoId?: number;
  status?: StatusAvistamento;
}