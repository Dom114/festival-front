/** Compare deux objets par leur id : nécessaire pour pré-sélectionner les <select> liés avec [ngValue] en modification. */
export function compareById(a: { id?: number } | null, b: { id?: number } | null): boolean {
  return a && b ? a.id === b.id : a === b;
}
