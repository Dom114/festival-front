export interface Festival {
  id?: number;
  nom: string;
  lieu: string;
  dateDebut: string; // LocalDate -> "yyyy-MM-dd"
  dateFin: string;   // LocalDate -> "yyyy-MM-dd"
  capaciteMax: number;
}
