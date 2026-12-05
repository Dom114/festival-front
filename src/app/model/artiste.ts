import { GenreMusical } from './genre-musical';

export interface Artiste {
  id?: number;
  nom: string;
  pays?: string;
  genre: GenreMusical;
}

// Correspond au record Java ArtisteProgrammation (GET /api/artistes/populaires)
export interface ArtisteProgrammation {
  artisteId: number;
  nom: string;
  nombreConcerts: number;
}
