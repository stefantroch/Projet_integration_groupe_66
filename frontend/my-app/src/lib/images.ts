import { API_URL } from "@/lib/auth-client";

// Construit l'URL d'une image stockée en base, servie par GET /api/images/:cle.
// Renvoie null si aucune clé n'est donnée.
export function urlImage(cle: string | null | undefined): string | null {
  if (!cle) return null;
  return `${API_URL}/api/images/${encodeURIComponent(cle)}`;
}
