// Format unique des erreurs renvoyées par le backend (record Java ApiError)
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  details?: Record<string, string>; // champ -> message (erreurs de validation 400)
}
