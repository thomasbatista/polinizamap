import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegiaoRequest, RegiaoResponse } from '../models/regiao.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RegiaoService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  listar(): Observable<RegiaoResponse[]> {
    return this.http.get<RegiaoResponse[]>(`${this.apiUrl}/regioes`);
  }

  criar(request: RegiaoRequest): Observable<RegiaoResponse> {
    return this.http.post<RegiaoResponse>(`${this.apiUrl}/regioes`, request);
  }

  atualizar(id: number, request: RegiaoRequest): Observable<RegiaoResponse> {
    return this.http.put<RegiaoResponse>(`${this.apiUrl}/regioes/${id}`, request);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/regioes/${id}`);
  }
}