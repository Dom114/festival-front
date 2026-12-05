# Festival Front — Application Angular (DS2)

Frontend Angular du projet **Festival API** (Spring Boot, DS1). L'application consomme l'API REST du backend avec `HttpClient`.

## 1. Contexte métier

Gestion d'un **festival de musique** : un *festival* possède des *scènes* ; des *concerts* ont lieu sur une scène et réunissent un ou plusieurs *artistes* ; des *spectateurs* achètent des *billets* (STANDARD, VIP, PASS_COMPLET) pour un festival.

| Entité | Champs |
|---|---|
| Festival | nom, lieu, dateDebut, dateFin, capaciteMax |
| Scène | nom, capacité, festival |
| Artiste | nom, pays, genre (ROCK, POP, JAZZ, ELECTRO, RAP, CLASSIQUE, TRADITIONNEL) |
| Concert | titre, date, heureDebut, heureFin, scène, artistes[] |
| Spectateur | nom, prénom, email, téléphone |
| Billet | type, prix, dateAchat, festival, spectateur |

Règles métier du backend relayées dans l'interface : scène occupée sur un créneau (409), festival complet (409), email déjà utilisé (409), concert hors des dates du festival (400), suppression impossible si des données y sont liées (409).

## 2. Routes Angular (`app.routes.ts`)

| Entité | Liste | Ajout | Modification | Détails |
|---|---|---|---|---|
| Festivals | `/festivals` | `/festivals/new` | `/festivals/:id/edit` | `/festivals/:id` |
| Scènes | `/scenes` | `/scenes/new` | `/scenes/:id/edit` | — |
| Artistes | `/artistes` | `/artistes/new` | `/artistes/:id/edit` | `/artistes/:id` |
| Concerts | `/concerts` | `/concerts/new` | `/concerts/:id/edit` | — |
| Spectateurs | `/spectateurs` | `/spectateurs/new` | `/spectateurs/:id/edit` | — |
| Billets | `/billets` | `/billets/new` | `/billets/:id/edit` | — |

`/` redirige vers `/festivals`, toute route inconnue aussi.

## 3. Connexion au backend

- URL de l'API : **`src/app/service/api.config.ts`** → `API_BASE_URL = 'http://localhost:8081/api'` (seul endroit à modifier).
- Le backend doit tourner sur le port 8081 (`server.port=8081` dans `application.properties`), avec MySQL démarré.
- **CORS** : le backend doit autoriser `http://localhost:4200`. Ajouter la classe `WebConfig.java` (dossier `backend-patch/`) dans `com.esb.festival.config` côté Spring Boot, puis redémarrer le backend.
- `provideHttpClient()` est déclaré dans `app.config.ts`.

## 4. Lancer le projet

```bash
npm install
ng serve        # http://localhost:4200
```

## 5. Structure

```
src/app/
├─ components/        # listes, formulaires, détails + composants réutilisables
│  ├─ festival-list / festival-form / festival-detail / festival-card
│  ├─ scene-list / scene-form
│  ├─ artiste-list / artiste-form / artiste-detail
│  ├─ concert-list / concert-form
│  ├─ spectateur-list / spectateur-form
│  ├─ billet-list / billet-form
│  ├─ alert-message  # @Input / @Output / ngOnChanges / ngOnDestroy
│  └─ field-error    # affichage des erreurs de validation
├─ model/             # interfaces TypeScript = modèles du backend
├─ service/           # un service par entité (HttpClient) + api.config + gestion d'erreurs
├─ pipes/             # pipes personnalisés (duree, libelle)
├─ app.routes.ts
└─ app.config.ts / app.component.*
```

## 6. Où retrouver chaque notion du sujet

| Notion | Exemple dans le code |
|---|---|
| Router | `app.routes.ts`, `routerLink`, `router.navigate`, `router-outlet` |
| Interpolation | `{{ festival.nom }}` (toutes les vues) |
| Property binding | `[festival]="festival"`, `[disabled]="envoi"`, `[min]`, `[max]`, `[ngValue]` |
| Event binding | `(click)="supprimerFestival(...)"`, `(ngSubmit)="saveFestival()"`, `(change)` |
| Two-way binding | `[(ngModel)]="recherche"` (festival-list, artiste-list, spectateur-list), `[(ngModel)]="dateProgramme"` (festival-detail) |
| `*ngIf` / `*ngFor` | toutes les listes et tous les formulaires |
| `ngClass` / `ngStyle` | badges de statut, barre de progression (`festival-detail`) |
| `@Input` / `@Output` / `EventEmitter` | `festival-card` (parent : `festival-list`), `alert-message`, `field-error` |
| Pipes standard | `date`, `uppercase`, `lowercase`, `currency`, `number`, `slice` |
| Pipes personnalisés | `duree` (durée d'un concert), `libelle` (valeur d'enum lisible) |
| `ngOnInit` | chargement des données dans chaque liste / formulaire |
| `ngOnChanges` | `alert-message` (minuteur), `festival-card` (statut dérivé de l'@Input) |
| `ngOnDestroy` | `alert-message` (clearTimeout), `festival-detail` / `artiste-detail` (unsubscribe) |
| Formulaires réactifs | `FormBuilder`, `Validators`, validateurs de groupe (dates, heures) |
| Services + HttpClient | `service/*.service.ts`, CRUD + endpoints personnalisés du backend |
| Gestion des erreurs HTTP | `service/api-error.util.ts` : 0, 400 (détails par champ), 404, 409 |
