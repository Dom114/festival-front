import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Spectateur } from '../../model/spectateur';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { SpectateurService } from '../../service/spectateur.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-spectateur-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent],
  templateUrl: './spectateur-form.component.html'
})
export class SpectateurFormComponent implements OnInit {
  spectateurForm: FormGroup;
  spectateurId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private spectateurService: SpectateurService
  ) {
    this.spectateurForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      prenom: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.pattern(/^[0-9+\s().-]{6,20}$/)]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.spectateurId = Number(id);
      this.chargement = true;
      this.spectateurService.getSpectateur(this.spectateurId).subscribe({
        next: spectateur => {
          this.spectateurForm.patchValue(spectateur);
          this.chargement = false;
        },
        error: (err: HttpErrorResponse) => {
          this.erreur = toErreur(err, 'Ce spectateur').message;
          this.introuvable = true;
          this.chargement = false;
        }
      });
    }
  }

  saveSpectateur(): void {
    if (this.spectateurForm.invalid) {
      this.spectateurForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const spectateur: Spectateur = this.spectateurForm.value;
    const requete = this.spectateurId
      ? this.spectateurService.updateSpectateur(this.spectateurId, spectateur)
      : this.spectateurService.addSpectateur(spectateur);
    requete.subscribe({
      next: () => {
        const message = this.spectateurId ? 'Spectateur modifié avec succès.' : 'Spectateur créé avec succès.';
        this.router.navigate(['/spectateurs'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Ce spectateur'); // ex. 409 : email déjà utilisé
        this.erreur = e.message;
        appliquerErreursServeur(this.spectateurForm, e.details);
        this.envoi = false;
      }
    });
  }
}
