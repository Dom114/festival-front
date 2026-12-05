import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Concert } from '../../model/concert';
import { DureePipe } from '../../pipes/duree.pipe';
import { toErreur } from '../../service/api-error.util';
import { ConcertService } from '../../service/concert.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-concert-list',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertMessageComponent, DureePipe],
  templateUrl: './concert-list.component.html'
})
export class ConcertListComponent implements OnInit {
  concerts: Concert[] = [];
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private concertService: ConcertService) {}

  ngOnInit(): void {
    this.succes = history.state?.message ?? null;
    this.chargerConcerts();
  }

  chargerConcerts(): void {
    this.chargement = true;
    this.erreur = null;
    this.concertService.getConcerts().subscribe({
      next: data => {
        this.concerts = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err).message;
        this.chargement = false;
      }
    });
  }

  supprimerConcert(concert: Concert): void {
    if (!confirm(`Supprimer le concert « ${concert.titre} » ?`)) {
      return;
    }
    this.erreur = null;
    this.concertService.deleteConcert(concert.id!).subscribe({
      next: () => {
        this.concerts = this.concerts.filter(c => c.id !== concert.id);
        this.succes = 'Concert supprimé avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce concert').message;
        this.chargerConcerts();
      }
    });
  }
}
