import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Spectateur } from '../model/spectateur';
import { TypeBillet } from '../model/type-billet';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class SpectateurService {
  private apiUrl = `${API_BASE_URL}/spectateurs`;

  constructor(private http: HttpClient) {}

  getSpectateurs(): Observable<Spectateur[]> {
    return this.http.get<Spectateur[]>(this.apiUrl);
  }

  getSpectateur(id: number): Observable<Spectateur> {
    return this.http.get<Spectateur>(`${this.apiUrl}/${id}`);
  }

  getSpectateursByTypeBillet(type: TypeBillet): Observable<Spectateur[]> {
    return this.http.get<Spectateur[]>(`${this.apiUrl}/billet/${type}`);
  }

  addSpectateur(spectateur: Spectateur): Observable<Spectateur> {
    return this.http.post<Spectateur>(this.apiUrl, spectateur);
  }

  updateSpectateur(id: number, spectateur: Spectateur): Observable<Spectateur> {
    return this.http.put<Spectateur>(`${this.apiUrl}/${id}`, spectateur);
  }

  deleteSpectateur(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
