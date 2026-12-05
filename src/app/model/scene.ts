import { Festival } from './festival';

export interface Scene {
  id?: number;
  nom: string;
  capacite: number;
  festival: Festival;
}
