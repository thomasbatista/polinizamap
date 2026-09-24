import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AvistamentoResponse } from '../models/avistamento.model';

@Injectable({
  providedIn: 'root',
})
export class AvistamentoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080';

  listar(): Observable<AvistamentoResponse[]> {
    return this.http.get<AvistamentoResponse[]>(`${this.apiUrl}/avistamentos`);
  }
}