import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Artiste, ArtisteProgrammation } from '../model/artiste';
import { GenreMusical } from '../model/genre-musical';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class ArtisteService {
  private apiUrl = `${API_BASE_URL}/artistes`;

  constructor(private http: HttpClient) {}

  getArtistes(): Observable<Artiste[]> {
    return this.http.get<Artiste[]>(this.apiUrl);
  }

  getArtiste(id: number): Observable<Artiste> {
    return this.http.get<Artiste>(`${this.apiUrl}/${id}`);
  }

  getArtistesByGenre(genre: GenreMusical): Observable<Artiste[]> {
    return this.http.get<Artiste[]>(`${this.apiUrl}/genre/${genre}`);
  }

  getArtistesPopulaires(): Observable<ArtisteProgrammation[]> {
    return this.http.get<ArtisteProgrammation[]>(`${this.apiUrl}/populaires`);
  }

  addArtiste(artiste: Artiste): Observable<Artiste> {
    return this.http.post<Artiste>(this.apiUrl, artiste);
  }

  updateArtiste(id: number, artiste: Artiste): Observable<Artiste> {
    return this.http.put<Artiste>(`${this.apiUrl}/${id}`, artiste);
  }

  deleteArtiste(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
