import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Artiste } from '../../model/artiste';
import { Concert } from '../../model/concert';
import { Scene } from '../../model/scene';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { ArtisteService } from '../../service/artiste.service';
import { ConcertService } from '../../service/concert.service';
import { compareById } from '../../service/form.util';
import { SceneService } from '../../service/scene.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

// Règle du backend : l'heure de fin doit être après l'heure de début
function heuresCoherentes(group: AbstractControl): ValidationErrors | null {
  const debut = group.get('heureDebut')?.value;
  const fin = group.get('heureFin')?.value;
  return debut && fin && fin <= debut ? { heuresInvalides: true } : null;
}

@Component({
  selector: 'app-concert-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent],
  templateUrl: './concert-form.component.html'
})
export class ConcertFormComponent implements OnInit {
  concertForm: FormGroup;
  scenes: Scene[] = [];
  artistes: Artiste[] = [];
  concertId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;
  compareById = compareById;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private concertService: ConcertService,
    private sceneService: SceneService,
    private artisteService: ArtisteService
  ) {
    this.concertForm = this.fb.group(
      {
        titre: ['', [Validators.required, Validators.maxLength(150)]],
        dateConcert: ['', [Validators.required]],
        heureDebut: ['', [Validators.required]],
        heureFin: ['', [Validators.required]],
        scene: [null, [Validators.required]],
        artistes: [[], [Validators.required]] // tableau vide => erreur "required" (au moins un artiste)
      },
      { validators: heuresCoherentes }
    );
  }

  // ngOnInit : charge scènes et artistes pour les listes déroulantes, puis le concert en mode modification
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.concertId = id ? Number(id) : null;
    this.chargement = true;
    forkJoin({
      scenes: this.sceneService.getScenes(),
      artistes: this.artisteService.getArtistes(),
      concert: this.concertId ? this.concertService.getConcert(this.concertId) : of(null)
    }).subscribe({
      next: resultat => {
        this.scenes = resultat.scenes;
        this.artistes = resultat.artistes;
        if (resultat.concert) {
          this.concertForm.patchValue({
            ...resultat.concert,
            heureDebut: resultat.concert.heureDebut.slice(0, 5), // "20:00:00" -> "20:00" pour <input type="time">
            heureFin: resultat.concert.heureFin.slice(0, 5)
          });
        }
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce concert').message;
        this.introuvable = true;
        this.chargement = false;
      }
    });
  }

  // Aide l'utilisateur : rappelle les dates du festival de la scène choisie (le backend refuse une date hors festival)
  get festivalDeLaScene() {
    return (this.concertForm.get('scene')?.value as Scene | null)?.festival ?? null;
  }

  saveConcert(): void {
    if (this.concertForm.invalid) {
      this.concertForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const concert: Concert = this.concertForm.value;
    const requete = this.concertId
      ? this.concertService.updateConcert(this.concertId, concert)
      : this.concertService.addConcert(concert);
    requete.subscribe({
      next: () => {
        const message = this.concertId ? 'Concert modifié avec succès.' : 'Concert créé avec succès.';
        this.router.navigate(['/concerts'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Ce concert'); // ex. 409 : scène déjà occupée sur ce créneau
        this.erreur = e.message;
        appliquerErreursServeur(this.concertForm, e.details);
        this.envoi = false;
      }
    });
  }
}
