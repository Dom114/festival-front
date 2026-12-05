import { provideHttpClient } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Dates, nombres et devises affichés au format français par les pipes (date, number, currency)
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(), // fournit HttpClient aux services (liaison avec le backend)
    { provide: LOCALE_ID, useValue: 'fr' }
  ]
};
