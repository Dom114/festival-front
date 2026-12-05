import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { ApiError } from '../model/api-error';

export interface ErreurAffichable {
  message: string;
  details?: Record<string, string>;
}

/** Transforme une erreur HTTP en message lisible pour l'utilisateur. */
export function toErreur(err: HttpErrorResponse, ressource = 'La ressource demandée'): ErreurAffichable {
  if (err.status === 0) {
    return { message: 'Impossible de contacter le serveur. Vérifiez que le backend Spring Boot est démarré (port 8080).' };
  }
  const api = err.error as ApiError | null;
  const messageApi = api && typeof api === 'object' && api.message ? api.message : null;

  switch (err.status) {
    case 404:
      return { message: messageApi ?? `${ressource} n'existe pas.` };
    case 400:
      return { message: messageApi ?? 'Les données envoyées ne sont pas valides.', details: api?.details };
    case 409:
      return { message: messageApi ?? 'Opération impossible : conflit avec des données existantes.' };
    default:
      return { message: messageApi ?? `Erreur inattendue du serveur (code ${err.status}).` };
  }
}

/** Affiche sous chaque champ les erreurs de validation renvoyées par le backend (details). */
export function appliquerErreursServeur(form: FormGroup, details?: Record<string, string>): void {
  if (!details) return;
  Object.entries(details).forEach(([champ, message]) => {
    const control = form.get(champ);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), serveur: message });
      control.markAsTouched();
    }
  });
}
