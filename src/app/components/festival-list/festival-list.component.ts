import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Festival } from '../../model/festival';
import { FestivalService } from '../../service/festival.service';
import { toErreur } from '../../service/api-error.util';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FestivalCardComponent } from '../festival-card/festival-card.component';

@Component({
  selector: 'app-festival-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AlertMessageComponent, FestivalCardComponent],
  templateUrl: './festival-list.component.html'
})
export class FestivalListComponent implements OnInit {
  festivals: Festival[] = [];
  recherche = ''; // lié au champ de recherche avec [(ngModel)]
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private festivalService: FestivalService, private router: Router) {}

  // ngOnInit : chargement initial des festivals depuis l'API une fois le composant prêt
  ngOnInit(): void {
    this.succes = history.state?.message ?? null; // message renvoyé par le formulaire après un ajout/modification
    this.chargerFestivals();
  }

  chargerFestivals(): void {
    this.chargement = true;
    this.erreur = null;
    this.festivalService.getFestivals().subscribe({
      next: data => {
        this.festivals = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err).message;
        this.chargement = false;
      }
    });
  }

  get festivalsFiltres(): Festival[] {
    const terme = this.recherche.trim().toLowerCase();
    return this.festivals.filter(f => f.nom.toLowerCase().includes(terme) || f.lieu.toLowerCase().includes(terme));
  }

  // Appelée par l'événement (supprimer) émis par le composant enfant FestivalCard
  supprimerFestival(festival: Festival): void {
    if (!confirm(`Supprimer le festival « ${festival.nom} » ?`)) {
      return;
    }
    this.erreur = null;
    this.festivalService.deleteFestival(festival.id!).subscribe({
      next: () => {
        this.festivals = this.festivals.filter(f => f.id !== festival.id);
        this.succes = 'Festival supprimé avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce festival').message;
        this.chargerFestivals(); // resynchronise la liste avec le serveur (évite un état incohérent)
      }
    });
  }

  // Appelée par l'événement (selectionner) émis par l'enfant
  voirDetails(festival: Festival): void {
    this.router.navigate(['/festivals', festival.id]);
  }
}
