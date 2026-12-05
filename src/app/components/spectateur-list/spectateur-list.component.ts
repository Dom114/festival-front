import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Spectateur } from '../../model/spectateur';
import { TYPES_BILLET, TypeBillet } from '../../model/type-billet';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { toErreur } from '../../service/api-error.util';
import { SpectateurService } from '../../service/spectateur.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-spectateur-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AlertMessageComponent, LibellePipe],
  templateUrl: './spectateur-list.component.html'
})
export class SpectateurListComponent implements OnInit {
  spectateurs: Spectateur[] = [];
  types = TYPES_BILLET;
  typeFiltre: TypeBillet | '' = '';
  recherche = ''; // [(ngModel)]
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private spectateurService: SpectateurService) {}

  ngOnInit(): void {
    this.succes = history.state?.message ?? null;
    this.chargerSpectateurs();
  }

  chargerSpectateurs(): void {
    this.chargement = true;
    this.erreur = null;
    const requete = this.typeFiltre
      ? this.spectateurService.getSpectateursByTypeBillet(this.typeFiltre)
      : this.spectateurService.getSpectateurs();
    requete.subscribe({
      next: data => {
        this.spectateurs = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.spectateurs = [];
        this.erreur = toErreur(err).message;
        this.chargement = false;
      }
    });
  }

  filtrerParType(type: TypeBillet | ''): void {
    this.typeFiltre = type;
    this.chargerSpectateurs();
  }

  get spectateursFiltres(): Spectateur[] {
    const terme = this.recherche.trim().toLowerCase();
    return this.spectateurs.filter(s =>
      `${s.prenom} ${s.nom} ${s.email}`.toLowerCase().includes(terme)
    );
  }

  supprimerSpectateur(spectateur: Spectateur): void {
    if (!confirm(`Supprimer le spectateur « ${spectateur.prenom} ${spectateur.nom} » ?`)) {
      return;
    }
    this.erreur = null;
    this.spectateurService.deleteSpectateur(spectateur.id!).subscribe({
      next: () => {
        this.spectateurs = this.spectateurs.filter(s => s.id !== spectateur.id);
        this.succes = 'Spectateur supprimé avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Ce spectateur').message; // ex. 409 : il possède des billets
        this.chargerSpectateurs();
      }
    });
  }
}
