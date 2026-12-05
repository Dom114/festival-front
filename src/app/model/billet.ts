import { Festival } from './festival';
import { Spectateur } from './spectateur';
import { TypeBillet } from './type-billet';

export interface Billet {
  id?: number;
  typeBillet: TypeBillet;
  prix: number;
  dateAchat?: string; // optionnel : le backend met la date du jour si absente
  festival: Festival;
  spectateur: Spectateur;
}
