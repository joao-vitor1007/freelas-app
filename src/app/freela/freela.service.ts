import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Freela, FreelaRequest } from './freela.types';

@Injectable({ providedIn: 'root' })
export class FreelaService {
  private readonly http = inject(HttpClient);

  private readonly urlApi = `${environment.apiUrl}/freelas`;

  publicar(freela: FreelaRequest): Observable<Freela> {
    return this.http.post<Freela>(this.urlApi, freela);
  }

  consultarPublicados(): Observable<Freela[]> {
    return this.http.get<Freela[]>(`${this.urlApi}/publicados`);
  }

  consultarDisponiveis(): Observable<Freela[]> {
    return this.http.get<Freela[]>(this.urlApi);
  }
}
