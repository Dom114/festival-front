import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Billet } from '../../model/billet';
import { Festival } from '../../model/festival';
import { Spectateur } from '../../model/spectateur';
import { TYPES_BILLET } from '../../model/type-billet';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { BilletService } from '../../service/billet.service';
import { FestivalService } from '../../service/festival.service';
import { compareById } from '../../service/form.util';
import { SpectateurService } from '../../service/spectateur.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-billet-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent, LibellePipe],
  templateUrl: './billet-form.component.html'
})
export class BilletFormComponent implements OnInit {
  billetForm: FormGroup;
  types = TYPES_BILLET;
  festivals: Festival[] = [];
  spectateurs: Spectateur[] = [];
  billetId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;
  compareById = compareById;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private billetService: BilletService,
    private festivalService: FestivalService,
    private spectateurService: SpectateurService
  ) {
    this.billetForm = this.fb.group({
      typeBillet: [null, [Validators.required]],
      prix: [null, [Validators.required, Validators.min(0.01)]],
      dateAchat: [''], // facultatif : le backend utilise la date du jour si elle est absente
      festival: [null, [Validators.required]],
      spectateur: [null, [Validators.required]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.billetId = id ? Number(id) : null;
    this.chargement = true;
    forkJoin({
      festivals: this.festivalService.getFestivals(),
      spectateurs: this.spectateurService.getSpectateurs(),
      billet: this.billetId ? this.billetService.getBillet(this.billetId) : of(null)
    }).subscribe({
      next: resultat => {
        this.festivals = resultat.festivals;
        this.spectateurs = resultat.spectateurs;
        if (resultat.billet) {
          this.billetForm.patchValue(resultat.billet);
        }
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce billet').message;
        this.introuvable = true;
        this.chargement = false;
      }
    });
  }

  saveBillet(): void {
    if (this.billetForm.invalid) {
      this.billetForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const valeurs = this.billetForm.value;
    // On n'envoie pas dateAchat vide : le backend la renseigne automatiquement
    const billet: Billet = { ...valeurs, dateAchat: valeurs.dateAchat || undefined };
    const requete = this.billetId
      ? this.billetService.updateBillet(this.billetId, billet)
      : this.billetService.addBillet(billet);
    requete.subscribe({
      next: () => {
        const message = this.billetId ? 'Billet modifié avec succès.' : 'Billet créé avec succès.';
        this.router.navigate(['/billets'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Ce billet'); // ex. 409 : festival complet
        this.erreur = e.message;
        appliquerErreursServeur(this.billetForm, e.details);
        this.envoi = false;
      }
    });
  }
}
