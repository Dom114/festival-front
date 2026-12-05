import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Artiste, ArtisteProgrammation } from '../../model/artiste';
import { GENRES, GenreMusical } from '../../model/genre-musical';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { toErreur } from '../../service/api-error.util';
import { ArtisteService } from '../../service/artiste.service';
import { AlertMessageComponent } from '../alert-message/alert-message.component';

@Component({
  selector: 'app-artiste-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AlertMessageComponent, LibellePipe],
  templateUrl: './artiste-list.component.html'
})
export class ArtisteListComponent implements OnInit {
  artistes: Artiste[] = [];
  populaires: ArtisteProgrammation[] = [];
  genres = GENRES;
  genreFiltre: GenreMusical | '' = '';
  recherche = ''; // [(ngModel)]
  afficherPopulaires = false;
  chargement = false;
  erreur: string | null = null;
  succes: string | null = null;

  constructor(private artisteService: ArtisteService) {}

  ngOnInit(): void {
    this.succes = history.state?.message ?? null;
    this.chargerArtistes();
  }

  chargerArtistes(): void {
    this.chargement = true;
    this.erreur = null;
    const requete = this.genreFiltre
      ? this.artisteService.getArtistesByGenre(this.genreFiltre)
      : this.artisteService.getArtistes();
    requete.subscribe({
      next: data => {
        this.artistes = data;
        this.chargement = false;
      },
      error: (err: HttpErrorResponse) => {
        this.artistes = [];
        this.erreur = toErreur(err).message;
        this.chargement = false;
      }
    });
  }

  filtrerParGenre(genre: GenreMusical | ''): void {
    this.genreFiltre = genre;
    this.chargerArtistes();
  }

  get artistesFiltres(): Artiste[] {
    const terme = this.recherche.trim().toLowerCase();
    return this.artistes.filter(a => a.nom.toLowerCase().includes(terme) || (a.pays ?? '').toLowerCase().includes(terme));
  }

  basculerPopulaires(): void {
    this.afficherPopulaires = !this.afficherPopulaires;
    if (this.afficherPopulaires) {
      this.artisteService.getArtistesPopulaires().subscribe({
        next: data => (this.populaires = data),
        error: (err: HttpErrorResponse) => {
          this.afficherPopulaires = false;
          this.erreur = toErreur(err).message;
        }
      });
    }
  }

  supprimerArtiste(artiste: Artiste): void {
    if (!confirm(`Supprimer l'artiste « ${artiste.nom} » ?`)) {
      return;
    }
    this.erreur = null;
    this.artisteService.deleteArtiste(artiste.id!).subscribe({
      next: () => {
        this.artistes = this.artistes.filter(a => a.id !== artiste.id);
        this.succes = 'Artiste supprimé avec succès.';
      },
      error: (err: HttpErrorResponse) => {
        this.erreur = toErreur(err, 'Cet artiste').message;
        this.chargerArtistes();
      }
    });
  }
}
