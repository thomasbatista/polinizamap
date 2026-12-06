import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EspecieRequest, EspecieResponse } from '../models/especie.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EspecieService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  listar(): Observable<EspecieResponse[]> {
    return this.http.get<EspecieResponse[]>(`${this.apiUrl}/especies`);
  }

  criar(request: EspecieRequest): Observable<EspecieResponse> {
    return this.http.post<EspecieResponse>(`${this.apiUrl}/especies`, request);
  }

  atualizar(id: number, request: EspecieRequest): Observable<EspecieResponse> {
    return this.http.put<EspecieResponse>(`${this.apiUrl}/especies/${id}`, request);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/especies/${id}`);
  }
}