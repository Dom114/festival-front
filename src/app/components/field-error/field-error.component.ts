import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-field-error',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './field-error.component.html'
})
export class FieldErrorComponent {
  // Le champ du formulaire à surveiller (transmis par le parent)
  @Input() control: AbstractControl | null = null;
  // Message à afficher pour chaque type d'erreur : { required: '...', maxlength: '...' }
  @Input() messages: Record<string, string> = {};

  get erreurs(): string[] {
    if (!this.control || !this.control.errors || !(this.control.touched || this.control.dirty)) {
      return [];
    }
    return Object.keys(this.control.errors).map(cle =>
      // 'serveur' = message de validation renvoyé par le backend (details)
      cle === 'serveur' ? this.control!.errors!['serveur'] : (this.messages[cle] ?? 'Valeur invalide.')
    );
  }
}
