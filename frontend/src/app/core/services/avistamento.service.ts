import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AvistamentoRequest,
  AvistamentoResponse,
  FiltroAvistamento,
  ValidacaoRequest,
} from '../models/avistamento.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AvistamentoService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  listar(filtro: FiltroAvistamento = {}): Observable<AvistamentoResponse[]> {
    let params = new HttpParams();
    if (filtro.especieId) params = params.set('especieId', filtro.especieId);
    if (filtro.regiaoId) params = params.set('regiaoId', filtro.regiaoId);
    if (filtro.status) params = params.set('status', filtro.status);
    return this.http.get<AvistamentoResponse[]>(`${this.apiUrl}/avistamentos`, { params });
  }

  buscarPorId(id: number): Observable<AvistamentoResponse> {
    return this.http.get<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}`);
  }

  criar(request: AvistamentoRequest): Observable<AvistamentoResponse> {
    return this.http.post<AvistamentoResponse>(`${this.apiUrl}/avistamentos`, request);
  }

  atualizar(id: number, request: AvistamentoRequest): Observable<AvistamentoResponse> {
    return this.http.put<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}`, request);
  }

  validar(id: number, request: ValidacaoRequest): Observable<AvistamentoResponse> {
    return this.http.patch<AvistamentoResponse>(`${this.apiUrl}/avistamentos/${id}/validar`, request);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/avistamentos/${id}`);
  }
}