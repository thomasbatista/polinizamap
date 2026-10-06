import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RegiaoResponse } from '../models/regiao.model';

@Injectable({ providedIn: 'root' })
export class RegiaoService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080';

  listar(): Observable<RegiaoResponse[]> {
    return this.http.get<RegiaoResponse[]>(`${this.apiUrl}/regioes`);
  }
}