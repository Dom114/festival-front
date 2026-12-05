// Correspond au record Java StatistiquesFestival (GET /api/festivals/{id}/statistiques)
export interface StatistiquesFestival {
  festivalId: number;
  nom: string;
  billetsVendus: number;
  capaciteMax: number;
  placesRestantes: number;
  chiffreAffaires: number;
}
