import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, RegisterRequest, User, AuthState } from '../models/auth.model';
import { environment } from '../../../environments/environment';

interface JwtPayload {
  sub: string;
  role: 'CIDADAO' | 'PESQUISADOR' | 'ADMIN';
  iat: number;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private authState = new BehaviorSubject<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false
  });

  public authState$ = this.authState.asObservable();

  constructor() {
    this.restoreSession();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials)
      .pipe(
        tap(response => this.setSession(response.token))
      );
  }

  register(data: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/register`, data)
      .pipe(
        tap(response => this.setSession(response.token))
      );
  }

  logout(): void {
    localStorage.removeItem('token');
    this.authState.next({
      user: null,
      token: null,
      isAuthenticated: false
    });
  }

  getToken(): string | null {
    return this.authState.value.token;
  }

  getUser(): User | null {
    return this.authState.value.user;
  }

  isAuthenticated(): boolean {
    return this.authState.value.isAuthenticated;
  }

  hasRole(role: string): boolean {
    return this.authState.value.user?.role === role;
  }

  private setSession(token: string): void {
    const user = this.decodeToken(token);
    localStorage.setItem('token', token);
    this.authState.next({
      user,
      token,
      isAuthenticated: true
    });
  }

  private decodeToken(token: string): User | null {
    try {
      const payloadBase64 = token.split('.')[1];
      const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
      const payload: JwtPayload = JSON.parse(payloadJson);
      return { email: payload.sub, role: payload.role };
    } catch {
      return null;
    }
  }

  private restoreSession(): void {
    const token = localStorage.getItem('token');
    if (!token) return;

    const user = this.isTokenExpired(token) ? null : this.decodeToken(token);
    if (user) {
      this.authState.next({ user, token, isAuthenticated: true });
    } else {
      this.logout();
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payloadBase64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const { exp } = JSON.parse(atob(payloadBase64));
      return typeof exp !== 'number' || exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }
}