import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Festival } from '../../model/festival';

@Component({
  selector: 'app-festival-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './festival-card.component.html'
})
export class FestivalCardComponent implements OnChanges {
  // Le parent (liste) transmet le festival à afficher
  @Input() festival!: Festival;

  // L'enfant notifie le parent d'une action de l'utilisateur
  @Output() supprimer = new EventEmitter<Festival>();
  @Output() selectionner = new EventEmitter<Festival>();

  statut: 'À venir' | 'En cours' | 'Terminé' = 'À venir';

  // ngOnChanges : le statut est une valeur dérivée de l'@Input, on le recalcule à chaque changement du festival
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['festival'] && this.festival) {
      const aujourdhui = new Date().toISOString().slice(0, 10);
      if (aujourdhui < this.festival.dateDebut) {
        this.statut = 'À venir';
      } else if (aujourdhui > this.festival.dateFin) {
        this.statut = 'Terminé';
      } else {
        this.statut = 'En cours';
      }
    }
  }
}
