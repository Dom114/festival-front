import { Pipe, PipeTransform } from '@angular/core';

/** Pipe personnalisé : calcule la durée d'un concert. {{ '20:00:00' | duree:'21:30:00' }} -> 1h30 */
@Pipe({
  name: 'duree',
  standalone: true
})
export class DureePipe implements PipeTransform {
  transform(heureDebut: string, heureFin: string): string {
    if (!heureDebut || !heureFin) {
      return '';
    }
    const [h1, m1] = heureDebut.split(':').map(Number);
    const [h2, m2] = heureFin.split(':').map(Number);
    const total = h2 * 60 + m2 - (h1 * 60 + m1);
    if (total <= 0) {
      return '—';
    }
    const heures = Math.floor(total / 60);
    const minutes = total % 60;
    return minutes ? `${heures}h${minutes.toString().padStart(2, '0')}` : `${heures}h`;
  }
}
