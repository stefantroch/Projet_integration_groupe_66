import { getApi } from "@/lib/api";
import { photoHabitat } from "@/lib/photos";

// Une fiche animal telle que renvoyée par GET /api/animaux
// (debloque = true/false pour le joueur connecté)
export type Animal = {
  idAnimal: number;
  nom: string;
  famille: string;
  habitat: string;
  alimentation: string;
  description: string;
  imageFiche: string;
  debloque: boolean;
};

// Un habitat n'a pas de route dédiée : on le reconstruit à partir du champ `habitat` des animaux
export type Habitat = {
  nom: string;            // nom affiché et clé dans l'URL (fixé ici, pas en base)
  animaux: Animal[];
  debloques: number;      // nombre d'animaux débloqués par le joueur
  total: number;          // nombre total d'animaux dans cet habitat
  imageUrl: string | null; // photo de l'habitat (lien Cloudinary, lib/photos.ts)
};

// Les seuls habitats de l'app. Les noms sont fixes dans le code, pas dans la base.
export const HABITATS = ["Savane", "Forêt tropicale"] as const;

// Habitat de chaque animal, défini dans le code (par nom d'animal). Le champ `habitat` de la base est ignoré.
// Un animal absent de cette liste n'apparaît dans aucun habitat.
const HABITAT_DES_ANIMAUX: Record<string, (typeof HABITATS)[number]> = {
  "Lion": "Savane",
  "Tigre": "Forêt tropicale",
  "Girafe": "Savane",
  "Zèbre des plaines": "Savane",
  "Éléphant d'Afrique": "Savane",
};

// Nom d'habitat affiché pour un animal (d'après le code, pas la base)
export function habitatDe(nomAnimal: string): string {
  return HABITAT_DES_ANIMAUX[nomAnimal] ?? "—";
}

// Charge tous les animaux puis les regroupe par habitat (les 2 habitats fixes, dans cet ordre)
export async function chargerHabitats(): Promise<Habitat[]> {
  const animaux = await getApi<Animal[]>("/animaux");

  return HABITATS.map((nom) => {
    const liste = animaux.filter((a) => HABITAT_DES_ANIMAUX[a.nom] === nom);
    return {
      nom,
      animaux: liste,
      debloques: liste.filter((a) => a.debloque).length,
      total: liste.length,
      imageUrl: photoHabitat(nom),
    };
  });
}
