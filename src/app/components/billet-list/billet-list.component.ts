import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Billet } from '../../model/billet';
import { Festival } from '../../model/festival';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { toErreur } from '../../service/api-error.util';
import { DEVISE } from '../../service/api.config';
import { BilletService } from '../../service/billet.service';
import { FestivalService } from '../../service/festival.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-billet-list',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertMessageComponent, LibellePipe],
  templateUrl: './billet-list.component.html'
})
export class BilletListComponent implements OnInit {
  billets: Billet[] = [];
  festivals: Festival[] = [];
  festivalFiltre: number | null = null;
  devise = DEVISE;
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private billetService: BilletService, private festivalService: FestivalService) {}

  ngOnInit(): void {
    this.succes = history.state?.message ?? null;
    this.festivalService.getFestivals().subscribe({
      next: data => (this.festivals = data),
      error: (err: HttpErrorResponse) => (this.erreur = toErreur(err).message)
    });
    this.chargerBillets();
  }

  chargerBillets(): void {
    this.chargement = true;
    this.erreur = null;
    const requete = this.festivalFiltre
      ? this.billetService.getBilletsByFestival(this.festivalFiltre)
      : this.billetService.getBillets();
    requete.subscribe({
      next: data => {
        this.billets = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.billets = [];
        this.erreur = toErreur(err, 'Ce festival').message;
        this.chargement = false;
      }
    });
  }

  filtrerParFestival(valeur: string): void {
    this.festivalFiltre = valeur ? Number(valeur) : null;
    this.chargerBillets();
  }

  supprimerBillet(billet: Billet): void {
    if (!confirm(`Supprimer le billet n°${billet.id} ?`)) {
      return;
    }
    this.erreur = null;
    this.billetService.deleteBillet(billet.id!).subscribe({
      next: () => {
        this.billets = this.billets.filter(b => b.id !== billet.id);
        this.succes = 'Billet supprimé avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce billet').message;
        this.chargerBillets();
      }
    });
  }
}
