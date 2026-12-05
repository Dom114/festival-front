import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Concert } from '../model/concert';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class ConcertService {
  private apiUrl = `${API_BASE_URL}/concerts`;

  constructor(private http: HttpClient) {}

  getConcerts(): Observable<Concert[]> {
    return this.http.get<Concert[]>(this.apiUrl);
  }

  getConcert(id: number): Observable<Concert> {
    return this.http.get<Concert>(`${this.apiUrl}/${id}`);
  }

  // Programme d'une journée : date au format yyyy-MM-dd
  getProgramme(festivalId: number, date: string): Observable<Concert[]> {
    return this.http.get<Concert[]>(`${this.apiUrl}/festival/${festivalId}/date/${date}`);
  }

  getConcertsByArtiste(artisteId: number): Observable<Concert[]> {
    return this.http.get<Concert[]>(`${this.apiUrl}/artiste/${artisteId}`);
  }

  addConcert(concert: Concert): Observable<Concert> {
    return this.http.post<Concert>(this.apiUrl, concert);
  }

  updateConcert(id: number, concert: Concert): Observable<Concert> {
    return this.http.put<Concert>(`${this.apiUrl}/${id}`, concert);
  }

  deleteConcert(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
