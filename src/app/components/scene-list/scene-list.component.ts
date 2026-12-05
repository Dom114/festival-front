import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Festival } from '../../model/festival';
import { Scene } from '../../model/scene';
import { toErreur } from '../../service/api-error.util';
import { FestivalService } from '../../service/festival.service';
import { SceneService } from '../../service/scene.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-scene-list',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertMessageComponent],
  templateUrl: './scene-list.component.html'
})
export class SceneListComponent implements OnInit {
  scenes: Scene[] = [];
  festivals: Festival[] = [];
  festivalFiltre: number | null = null;
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private sceneService: SceneService, private festivalService: FestivalService) {}

  ngOnInit(): void {
    this.succes = history.state?.message ?? null;
    this.festivalService.getFestivals().subscribe({
      next: data => (this.festivals = data),
      error: (err: HttpErrorResponse) => (this.erreur = toErreur(err).message)
    });
    this.chargerScenes();
  }

  chargerScenes(): void {
    this.chargement = true;
    this.erreur = null;
    const requete = this.festivalFiltre
      ? this.sceneService.getScenesByFestival(this.festivalFiltre)
      : this.sceneService.getScenes();
    requete.subscribe({
      next: data => {
        this.scenes = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.scenes = [];
        this.erreur = toErreur(err, 'Ce festival').message;
        this.chargement = false;
      }
    });
  }

  filtrerParFestival(valeur: string): void {
    this.festivalFiltre = valeur ? Number(valeur) : null;
    this.chargerScenes();
  }

  supprimerScene(scene: Scene): void {
    if (!confirm(`Supprimer la scène « ${scene.nom} » ?`)) {
      return;
    }
    this.erreur = null;
    this.sceneService.deleteScene(scene.id!).subscribe({
      next: () => {
        this.scenes = this.scenes.filter(s => s.id !== scene.id);
        this.succes = 'Scène supprimée avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Cette scène').message;
        this.chargerScenes();
      }
    });
  }
}
