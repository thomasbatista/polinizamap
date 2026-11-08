export type StatusConservacao =
  | 'POUCO_PREOCUPANTE'
  | 'QUASE_AMEACADA'
  | 'VULNERAVEL'
  | 'EM_PERIGO'
  | 'CRITICAMENTE_EM_PERIGO';

export const LABEL_CONSERVACAO: Record<StatusConservacao, string> = {
  POUCO_PREOCUPANTE: 'Pouco preocupante',
  QUASE_AMEACADA: 'Quase ameaçada',
  VULNERAVEL: 'Vulnerável',
  EM_PERIGO: 'Em perigo',
  CRITICAMENTE_EM_PERIGO: 'Criticamente em perigo',
};

export interface EspecieRequest {
  nomePopular: string;
  nomeCientifico: string;
  statusConservacao: StatusConservacao;
}

export interface EspecieResponse {
  id: number;
  nomePopular: string;
  nomeCientifico: string;
  statusConservacao: StatusConservacao;
}