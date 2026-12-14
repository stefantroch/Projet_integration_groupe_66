import { urlImage } from "@/lib/images";

// Toutes les photos de l'app, hébergées sur Cloudinary.
// Pour changer une photo : remplacer le lien ci-dessous. Rien d'autre à faire (pas de base, pas de seed).
// Les clés animaux et habitats correspondent aux champs `nom` (animal) et `habitat` renvoyés par l'API.

export const PHOTOS = {
  animaux: {
    "Lion": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633459/011_The_lion_king_Tryggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent_nwzfc3.jpg",
    "Tigre": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633523/images_p66oyc.jpg",
    "Girafe": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633724/Giraffa_camelopardalis_angolensis_d6hz1u.jpg",
    "Zèbre des plaines": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633684/images_yvhlnp.jpg",
    "Éléphant d'Afrique": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633543/images_llgpk6.jpg",
  } as Record<string, string>,

  habitats: {
    "Savane": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633788/savaneafricaine_xdmml6.jpg",
    "Forêt tropicale": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796634112/jungle-morning-fog_byqkv4.jpg",
  } as Record<string, string>,

  accueil: {
    "Ma collection": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796634965/ensemble-animaux-sauvages_1308-29055_lmwpnj.avif",
    "Capturer": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796634245/bien-choisir-formation-photographie_ce3kuc.png",
    "Quiz": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796740051/design-arriere-plan-symbole-faq-moderne-elegant-pour-resoudre-problemes_1017-58258_wzqmoh.avif",
    // Ces deux cases n'avaient plus de photo (elles venaient de la base) : on reprend les photos Cloudinary déjà utilisées
    "Habitat": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796633788/savaneafricaine_xdmml6.jpg",
    "Succès": "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796634217/premier-endroit-illustration-de-m%C3%A9daille-d-36459628_zgu3vy.webp",
  } as Record<string, string>,

  badges: "https://res.cloudinary.com/ks0kgwqr/image/upload/v1796634217/premier-endroit-illustration-de-m%C3%A9daille-d-36459628_zgu3vy.webp",
};

// Green-IT : Cloudinary renvoie une image réduite à 800 px, dans le format le plus léger
// accepté par l'appareil (AVIF, WebP…) et une qualité ajustée automatiquement.
// Exemple mesuré : la girafe passe de 9,4 Mo à 251 ko.
export function optimiser(url: string | undefined, largeur = 800): string | undefined {
  return url?.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${largeur}/`);
}

// Photo d'un animal : d'abord le lien Cloudinary (par nom), sinon l'image de la base
export function photoAnimal(nom: string, imageFicheBase?: string | null): string | null {
  return optimiser(PHOTOS.animaux[nom]) ?? urlImage(imageFicheBase);
}

// Photo d'un habitat : d'abord le lien Cloudinary (par nom), sinon l'image de la base
export function photoHabitat(nom: string): string | null {
  return optimiser(PHOTOS.habitats[nom]) ?? urlImage(`habitat:${nom}`);
}

// Photo d'une case de l'accueil : d'abord le lien Cloudinary, sinon l'image de la base
export function photoAccueil(section: string, cleBase: string): string | null {
  return optimiser(PHOTOS.accueil[section], 600) ?? urlImage(cleBase);
}
