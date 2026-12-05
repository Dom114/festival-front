import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Festival } from '../model/festival';
import { StatistiquesFestival } from '../model/statistiques-festival';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class FestivalService {
  private apiUrl = `${API_BASE_URL}/festivals`;

  constructor(private http: HttpClient) {}

  getFestivals(): Observable<Festival[]> {
    return this.http.get<Festival[]>(this.apiUrl);
  }

  getFestival(id: number): Observable<Festival> {
    return this.http.get<Festival>(`${this.apiUrl}/${id}`);
  }

  addFestival(festival: Festival): Observable<Festival> {
    return this.http.post<Festival>(this.apiUrl, festival);
  }

  updateFestival(id: number, festival: Festival): Observable<Festival> {
    return this.http.put<Festival>(`${this.apiUrl}/${id}`, festival);
  }

  deleteFestival(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getStatistiques(id: number): Observable<StatistiquesFestival> {
    return this.http.get<StatistiquesFestival>(`${this.apiUrl}/${id}/statistiques`);
  }
}
