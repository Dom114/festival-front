import { Artiste } from './artiste';
import { Scene } from './scene';

export interface Concert {
  id?: number;
  titre: string;
  dateConcert: string; // LocalDate -> "yyyy-MM-dd"
  heureDebut: string;  // LocalTime -> "HH:mm" ou "HH:mm:ss"
  heureFin: string;    // LocalTime -> "HH:mm" ou "HH:mm:ss"
  scene: Scene;
  artistes: Artiste[];
}
