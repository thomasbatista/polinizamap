export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  usuario: User;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
  role: 'CIDADAO';
}

export interface User {
  id: string;
  nome: string;
  email: string;
  role: 'CIDADAO' | 'PESQUISADOR' | 'ADMIN';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}