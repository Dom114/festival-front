import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Scene } from '../model/scene';
import { API_BASE_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class SceneService {
  private apiUrl = `${API_BASE_URL}/scenes`;

  constructor(private http: HttpClient) {}

  getScenes(): Observable<Scene[]> {
    return this.http.get<Scene[]>(this.apiUrl);
  }

  getScene(id: number): Observable<Scene> {
    return this.http.get<Scene>(`${this.apiUrl}/${id}`);
  }

  getScenesByFestival(festivalId: number): Observable<Scene[]> {
    return this.http.get<Scene[]>(`${this.apiUrl}/festival/${festivalId}`);
  }

  addScene(scene: Scene): Observable<Scene> {
    return this.http.post<Scene>(this.apiUrl, scene);
  }

  updateScene(id: number, scene: Scene): Observable<Scene> {
    return this.http.put<Scene>(`${this.apiUrl}/${id}`, scene);
  }

  deleteScene(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
