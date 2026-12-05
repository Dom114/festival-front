import { Pipe, PipeTransform } from '@angular/core';

/** Pipe personnalisé : rend lisible une valeur d'enum. {{ 'PASS_COMPLET' | libelle }} -> Pass complet */
@Pipe({
  name: 'libelle',
  standalone: true
})
export class LibellePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const texte = value.replace(/_/g, ' ').toLowerCase();
    return texte.charAt(0).toUpperCase() + texte.slice(1);
  }
}
