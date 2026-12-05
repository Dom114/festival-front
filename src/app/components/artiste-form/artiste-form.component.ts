import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Artiste } from '../../model/artiste';
import { GENRES } from '../../model/genre-musical';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { ArtisteService } from '../../service/artiste.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-artiste-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent, LibellePipe],
  templateUrl: './artiste-form.component.html'
})
export class ArtisteFormComponent implements OnInit {
  artisteForm: FormGroup;
  genres = GENRES;
  artisteId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private artisteService: ArtisteService
  ) {
    this.artisteForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      pays: ['', [Validators.maxLength(255)]],
      genre: [null, [Validators.required]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.artisteId = Number(id);
      this.chargement = true;
      this.artisteService.getArtiste(this.artisteId).subscribe({
        next: artiste => {
          this.artisteForm.patchValue(artiste);
          this.chargement = false;
        },
        error: (err: HttpErrorResponse) => {
          this.erreur = toErreur(err, 'Cet artiste').message;
          this.introuvable = true;
          this.chargement = false;
        }
      });
    }
  }

  saveArtiste(): void {
    if (this.artisteForm.invalid) {
      this.artisteForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const artiste: Artiste = this.artisteForm.value;
    const requete = this.artisteId
      ? this.artisteService.updateArtiste(this.artisteId, artiste)
      : this.artisteService.addArtiste(artiste);
    requete.subscribe({
      next: () => {
        const message = this.artisteId ? 'Artiste modifié avec succès.' : 'Artiste créé avec succès.';
        this.router.navigate(['/artistes'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Cet artiste');
        this.erreur = e.message;
        appliquerErreursServeur(this.artisteForm, e.details);
        this.envoi = false;
      }
    });
  }
}
