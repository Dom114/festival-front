import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { Artiste } from '../../model/artiste';
import { Concert } from '../../model/concert';
import { DureePipe } from '../../pipes/duree.pipe';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { toErreur } from '../../service/api-error.util';
import { ArtisteService } from '../../service/artiste.service';
import { ConcertService } from '../../service/concert.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-artiste-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertMessageComponent, DureePipe, LibellePipe],
  templateUrl: './artiste-detail.component.html'
})
export class ArtisteDetailComponent implements OnInit, OnDestroy {
  artiste?: Artiste;
  concerts: Concert[] = [];
  chargement = false;
  erreur: string | null = null;

  private paramsSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private artisteService: ArtisteService,
    private concertService: ConcertService
  ) {}

  ngOnInit(): void {
    this.paramsSub = this.route.paramMap.subscribe(params => this.charger(Number(params.get('id'))));
  }

  // ngOnDestroy : désabonnement de l'observable de route
  ngOnDestroy(): void {
    this.paramsSub?.unsubscribe();
  }

  charger(id: number): void {
    this.chargement = true;
    this.erreur = null;
    this.artiste = undefined;
    forkJoin({
      artiste: this.artisteService.getArtiste(id),
      concerts: this.concertService.getConcertsByArtiste(id)
    }).subscribe({
      next: resultat => {
        this.artiste = resultat.artiste;
        this.concerts = resultat.concerts;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Cet artiste').message;
        this.chargement = false;
      }
    });
  }
}
