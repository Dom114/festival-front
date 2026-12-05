import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-alert-message',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alert-message.component.html'
})
export class AlertMessageComponent implements OnChanges, OnDestroy {
  // Données transmises par le composant parent
  @Input() message: string | null = null;
  @Input() type: 'error' | 'success' = 'error';

  // Le parent est notifié quand l'alerte est fermée (bouton ou fermeture automatique)
  @Output() closed = new EventEmitter<void>();

  private timer?: ReturnType<typeof setTimeout>;

  // ngOnChanges : réagit à chaque nouveau message reçu via @Input.
  // Un message de succès se ferme tout seul après 5 s, on (re)lance donc le minuteur.
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['message']) {
      this.arreterMinuteur();
      if (this.message && this.type === 'success') {
        this.timer = setTimeout(() => this.close(), 5000);
      }
    }
  }

  close(): void {
    this.arreterMinuteur();
    this.closed.emit();
  }

  // ngOnDestroy : nettoie le minuteur pour éviter une fuite mémoire si le composant est retiré du DOM
  ngOnDestroy(): void {
    this.arreterMinuteur();
  }

  private arreterMinuteur(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
}
