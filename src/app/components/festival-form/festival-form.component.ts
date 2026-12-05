import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Festival } from '../../model/festival';
import { FestivalService } from '../../service/festival.service';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

// Règle du backend : la date de fin ne peut pas être avant la date de début
function datesCoherentes(group: AbstractControl): ValidationErrors | null {
  const debut = group.get('dateDebut')?.value;
  const fin = group.get('dateFin')?.value;
  return debut && fin && fin < debut ? { datesInvalides: true } : null;
}

@Component({
  selector: 'app-festival-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent],
  templateUrl: './festival-form.component.html'
})
export class FestivalFormComponent implements OnInit {
  festivalForm: FormGroup;
  festivalId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private festivalService: FestivalService
  ) {
    this.festivalForm = this.fb.group(
      {
        nom: ['', [Validators.required, Validators.maxLength(100)]],
        lieu: ['', [Validators.required]],
        dateDebut: ['', [Validators.required]],
        dateFin: ['', [Validators.required]],
        capaciteMax: [null, [Validators.required, Validators.min(1)]]
      },
      { validators: datesCoherentes }
    );
  }

  // ngOnInit : si l'URL contient un id (/festivals/:id/edit), on charge le festival pour pré-remplir le formulaire
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.festivalId = Number(id);
      this.chargement = true;
      this.festivalService.getFestival(this.festivalId).subscribe({
        next: festival => {
          this.festivalForm.patchValue(festival);
          this.chargement = false;
        },
        error: (err: HttpErrorResponse) => {
          this.erreur = toErreur(err, 'Ce festival').message;
          this.introuvable = true; // on n'affiche pas un formulaire vide pour une ressource inexistante
          this.chargement = false;
        }
      });
    }
  }

  saveFestival(): void {
    if (this.festivalForm.invalid) {
      this.festivalForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const festival: Festival = this.festivalForm.value;
    const requete = this.festivalId
      ? this.festivalService.updateFestival(this.festivalId, festival)
      : this.festivalService.addFestival(festival);

    requete.subscribe({
      next: () => {
        const message = this.festivalId ? 'Festival modifié avec succès.' : 'Festival créé avec succès.';
        this.router.navigate(['/festivals'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Ce festival');
        this.erreur = e.message;
        appliquerErreursServeur(this.festivalForm, e.details);
        this.envoi = false; // le formulaire reste modifiable : l'utilisateur peut corriger et réessayer
      }
    });
  }
}
