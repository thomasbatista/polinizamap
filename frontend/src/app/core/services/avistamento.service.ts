import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AvistamentoRequest,
  AvistamentoResponse,
  StatusAvistamento,
  ValidacaoRequest,
} from '../models/avistamento.model';

@Injectable({
  providedIn: 'root',
})
export class AvistamentoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080';

  listar(status?: StatusAvistamento): Observable<AvistamentoResponse[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<AvistamentoResponse[]>(`${this.apiUrl}/avistamentos`, { params });
  }

  criar(request: AvistamentoRequest): Observable<AvistamentoResponse> {
    return this.http.post<AvistamentoResponse>(`${this.apiUrl}/avistamentos`, request);
  }

  validar(id: number, request: ValidacaoRequest): Observable<AvistamentoResponse> {
    return this.http.patch<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}/validar`, request);
  }

  buscarPorId(id: number): Observable<AvistamentoResponse> {
    return this.http.get<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}`);
  }

  atualizar(id: number, request: AvistamentoRequest): Observable<AvistamentoResponse> {
    return this.http.put<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}`, request);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/avistamentos/${id}`);
  }
}