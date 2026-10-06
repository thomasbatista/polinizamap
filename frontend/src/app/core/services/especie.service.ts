import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EspecieResponse } from '../models/especie.model';

@Injectable({ providedIn: 'root' })
export class EspecieService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080';

  listar(): Observable<EspecieResponse[]> {
    return this.http.get<EspecieResponse[]>(`${this.apiUrl}/especies`);
  }
}