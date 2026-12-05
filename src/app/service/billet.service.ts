import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Billet } from '../model/billet';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class BilletService {
  private apiUrl = `${API_BASE_URL}/billets`;

  constructor(private http: HttpClient) {}

  getBillets(): Observable<Billet[]> {
    return this.http.get<Billet[]>(this.apiUrl);
  }

  getBillet(id: number): Observable<Billet> {
    return this.http.get<Billet>(`${this.apiUrl}/${id}`);
  }

  getBilletsByFestival(festivalId: number): Observable<Billet[]> {
    return this.http.get<Billet[]>(`${this.apiUrl}/festival/${festivalId}`);
  }

  getBilletsBySpectateur(spectateurId: number): Observable<Billet[]> {
    return this.http.get<Billet[]>(`${this.apiUrl}/spectateur/${spectateurId}`);
  }

  addBillet(billet: Billet): Observable<Billet> {
    return this.http.post<Billet>(this.apiUrl, billet);
  }

  updateBillet(id: number, billet: Billet): Observable<Billet> {
    return this.http.put<Billet>(`${this.apiUrl}/${id}`, billet);
  }

  deleteBillet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
