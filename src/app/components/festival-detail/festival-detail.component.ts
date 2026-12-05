import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { Concert } from '../../model/concert';
import { Festival } from '../../model/festival';
import { Scene } from '../../model/scene';
import { StatistiquesFestival } from '../../model/statistiques-festival';
import { DureePipe } from '../../pipes/duree.pipe';
import { toErreur } from '../../service/api-error.util';
import { DEVISE } from '../../service/api.config';
import { ConcertService } from '../../service/concert.service';
import { FestivalService } from '../../service/festival.service';
import { SceneService } from '../../service/scene.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-festival-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AlertMessageComponent, DureePipe],
  templateUrl: './festival-detail.component.html'
})
export class FestivalDetailComponent implements OnInit, OnDestroy {
  festival?: Festival;
  stats?: StatistiquesFestival;
  scenes: Scene[] = [];
  programme: Concert[] = [];
  dateProgramme = ''; // lié au champ date avec [(ngModel)]
  devise = DEVISE;
  chargement = false;
  erreur: string | null = null;

  private paramsSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private festivalService: FestivalService,
    private sceneService: SceneService,
    private concertService: ConcertService
  ) {}

  // ngOnInit : on s'abonne aux paramètres de l'URL pour recharger si l'id change (/festivals/1 -> /festivals/2)
  ngOnInit(): void {
    this.paramsSub = this.route.paramMap.subscribe(params => this.charger(Number(params.get('id'))));
  }

  // ngOnDestroy : on se désabonne de l'observable de route pour éviter une fuite mémoire
  ngOnDestroy(): void {
    this.paramsSub?.unsubscribe();
  }

  charger(id: number): void {
    this.chargement = true;
    this.erreur = null;
    this.festival = undefined;
    forkJoin({
      festival: this.festivalService.getFestival(id),
      stats: this.festivalService.getStatistiques(id),
      scenes: this.sceneService.getScenesByFestival(id)
    }).subscribe({
      next: resultat => {
        this.festival = resultat.festival;
        this.stats = resultat.stats;
        this.scenes = resultat.scenes;
        this.dateProgramme = resultat.festival.dateDebut;
        this.chargement = false;
        this.chargerProgramme();
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce festival').message;
        this.chargement = false;
      }
    });
  }

  chargerProgramme(): void {
    if (!this.festival?.id || !this.dateProgramme) {
      this.programme = [];
      return;
    }
    this.concertService.getProgramme(this.festival.id, this.dateProgramme).subscribe({
      next: concerts => (this.programme = concerts),
      error: (err: HttpErrorResponse) => {
        this.programme = [];
        this.erreur = toErreur(err).message;
      }
    });
  }

  get tauxRemplissage(): number {
    return this.stats && this.stats.capaciteMax ? Math.round((this.stats.billetsVendus * 100) / this.stats.capaciteMax) : 0;
  }
}
