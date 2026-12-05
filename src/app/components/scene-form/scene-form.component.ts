import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Festival } from '../../model/festival';
import { Scene } from '../../model/scene';
import { appliquerErreursServeur, toErreur } from '../../service/api-error.util';
import { FestivalService } from '../../service/festival.service';
import { compareById } from '../../service/form.util';
import { SceneService } from '../../service/scene.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';
import { FieldErrorComponent } from '../field-error/field-error.component';

@Component({
  selector: 'app-scene-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertMessageComponent, FieldErrorComponent],
  templateUrl: './scene-form.component.html'
})
export class SceneFormComponent implements OnInit {
  sceneForm: FormGroup;
  festivals: Festival[] = [];
  sceneId: number | null = null;
  chargement = false;
  envoi = false;
  introuvable = false;
  erreur: string | null = null;
  compareById = compareById;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private sceneService: SceneService,
    private festivalService: FestivalService
  ) {
    this.sceneForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      capacite: [null, [Validators.required, Validators.min(1)]],
      festival: [null, [Validators.required]]
    });
  }

  // ngOnInit : charge la liste des festivals (pour le <select>) et, en modification, la scène à éditer
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.sceneId = id ? Number(id) : null;
    this.chargement = true;
    forkJoin({
      festivals: this.festivalService.getFestivals(),
      scene: this.sceneId ? this.sceneService.getScene(this.sceneId) : of(null)
    }).subscribe({
      next: resultat => {
        this.festivals = resultat.festivals;
        if (resultat.scene) {
          this.sceneForm.patchValue(resultat.scene);
        }
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Cette scène').message;
        this.introuvable = true;
        this.chargement = false;
      }
    });
  }

  saveScene(): void {
    if (this.sceneForm.invalid) {
      this.sceneForm.markAllAsTouched();
      return;
    }
    this.envoi = true;
    this.erreur = null;
    const scene: Scene = this.sceneForm.value;
    const requete = this.sceneId ? this.sceneService.updateScene(this.sceneId, scene) : this.sceneService.addScene(scene);
    requete.subscribe({
      next: () => {
        const message = this.sceneId ? 'Scène modifiée avec succès.' : 'Scène créée avec succès.';
        this.router.navigate(['/scenes'], { state: { message } });
      },
      error: (err: HttpErrorResponse) => {
        const e = toErreur(err, 'Cette scène');
        this.erreur = e.message;
        appliquerErreursServeur(this.sceneForm, e.details);
        this.envoi = false;
      }
    });
  }
}
