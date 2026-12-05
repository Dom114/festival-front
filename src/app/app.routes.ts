import { Routes } from '@angular/router';
import { ArtisteDetailComponent } from './components/artiste-detail/artiste-detail.component';
import { ArtisteFormComponent } from './components/artiste-form/artiste-form.component';
import { ArtisteListComponent } from './components/artiste-list/artiste-list.component';
import { BilletFormComponent } from './components/billet-form/billet-form.component';
import { BilletListComponent } from './components/billet-list/billet-list.component';
import { ConcertFormComponent } from './components/concert-form/concert-form.component';
import { ConcertListComponent } from './components/concert-list/concert-list.component';
import { FestivalDetailComponent } from './components/festival-detail/festival-detail.component';
import { FestivalFormComponent } from './components/festival-form/festival-form.component';
import { FestivalListComponent } from './components/festival-list/festival-list.component';
import { SceneFormComponent } from './components/scene-form/scene-form.component';
import { SceneListComponent } from './components/scene-list/scene-list.component';
import { SpectateurFormComponent } from './components/spectateur-form/spectateur-form.component';
import { SpectateurListComponent } from './components/spectateur-list/spectateur-list.component';

// Attention à l'ordre : 'xxx/new' doit être déclaré avant 'xxx/:id'
export const routes: Routes = [
  // Festivals
  { path: 'festivals', component: FestivalListComponent },
  { path: 'festivals/new', component: FestivalFormComponent },
  { path: 'festivals/:id/edit', component: FestivalFormComponent },
  { path: 'festivals/:id', component: FestivalDetailComponent },

  // Scènes
  { path: 'scenes', component: SceneListComponent },
  { path: 'scenes/new', component: SceneFormComponent },
  { path: 'scenes/:id/edit', component: SceneFormComponent },

  // Artistes
  { path: 'artistes', component: ArtisteListComponent },
  { path: 'artistes/new', component: ArtisteFormComponent },
  { path: 'artistes/:id/edit', component: ArtisteFormComponent },
  { path: 'artistes/:id', component: ArtisteDetailComponent },

  // Concerts
  { path: 'concerts', component: ConcertListComponent },
  { path: 'concerts/new', component: ConcertFormComponent },
  { path: 'concerts/:id/edit', component: ConcertFormComponent },

  // Spectateurs
  { path: 'spectateurs', component: SpectateurListComponent },
  { path: 'spectateurs/new', component: SpectateurFormComponent },
  { path: 'spectateurs/:id/edit', component: SpectateurFormComponent },

  // Billets
  { path: 'billets', component: BilletListComponent },
  { path: 'billets/new', component: BilletFormComponent },
  { path: 'billets/:id/edit', component: BilletFormComponent },

  { path: '', redirectTo: '/festivals', pathMatch: 'full' },
  { path: '**', redirectTo: '/festivals' }
];
