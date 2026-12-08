// Remplit la table Image avec les photos de scripts/images/ et relie chaque animal à son image.
// Clés : "animal:<cleModele>", "habitat:<habitat>", "accueil:<nom>".
// Peut être relancé sans risque : une image déjà présente est mise à jour, pas recréée.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../src/prisma/db.ts';

const dossier = join(dirname(fileURLToPath(import.meta.url)), 'images');

const images: Record<string, { fichier: string; typeMime: string }> = {
  'animal:panthera_leo': { fichier: 'animal-lion.jpg', typeMime: 'image/jpeg' },
  'animal:panthera_tigris': { fichier: 'animal-tigre.jpg', typeMime: 'image/jpeg' },
  'animal:giraffa_camelopardalis': { fichier: 'animal-girafe.jpg', typeMime: 'image/jpeg' },
  'animal:equus_quagga': { fichier: 'animal-zebre.jpg', typeMime: 'image/jpeg' },
  'animal:loxodonta_africana': { fichier: 'animal-elephant.jpg', typeMime: 'image/jpeg' },

  'habitat:Savane': { fichier: 'habitat-savane.jpg', typeMime: 'image/jpeg' },
  'habitat:Forêt': { fichier: 'habitat-foret.jpg', typeMime: 'image/jpeg' },
  'habitat:Désert': { fichier: 'habitat-desert.jpg', typeMime: 'image/jpeg' },

  'accueil:collection': { fichier: 'accueil-collection.jpg', typeMime: 'image/jpeg' },
  'accueil:capturer': { fichier: 'accueil-capturer.jpg', typeMime: 'image/jpeg' },
  'accueil:habitat': { fichier: 'accueil-habitat.jpg', typeMime: 'image/jpeg' },
  'accueil:succes': { fichier: 'accueil-succes.jpg', typeMime: 'image/png' },
};

for (const [cle, { fichier, typeMime }] of Object.entries(images)) {
  const contenu = new Uint8Array(readFileSync(join(dossier, fichier)));
  const existe = await db.orm.public.Image.where({ cle }).first();
  if (existe) {
    await db.orm.public.Image.where({ cle }).update({ typeMime, contenu });
    console.log(`~ ${cle} mise à jour`);
  } else {
    await db.orm.public.Image.create({ cle, typeMime, contenu });
    console.log(`+ ${cle} ajoutée`);
  }
}

// Supprime les images d'habitats qui ne correspondent plus à aucun habitat simplifié
for (const ligne of await db.orm.public.Image.all()) {
  if (ligne.cle.startsWith('habitat:') && !(ligne.cle in images)) {
    await db.orm.public.Image.where({ cle: ligne.cle }).delete();
    console.log(`- ${ligne.cle} supprimée (habitat plus utilisé)`);
  }
}

// Chaque animal a un habitat simplifié et pointe vers sa clé d'image (lue par le front via /api/images/:cle)
const animaux: Record<string, string> = {
  panthera_leo: 'Savane',
  panthera_tigris: 'Forêt',
  giraffa_camelopardalis: 'Savane',
  equus_quagga: 'Savane',
  loxodonta_africana: 'Savane',
};
for (const [cleModele, habitat] of Object.entries(animaux)) {
  const existe = await db.orm.public.Animal.where({ cleModele }).first();
  if (!existe) {
    // Sans cette ligne, l'image n'est reliée à rien : lancer d'abord scripts/seed.ts
    console.warn(`! animal ${cleModele} absent de la base : image non reliée (lancer scripts/seed.ts)`);
    continue;
  }
  await db.orm.public.Animal.where({ cleModele }).update({ imageFiche: `animal:${cleModele}`, habitat });
  console.log(`= animal ${cleModele} : habitat ${habitat}, image reliée`);
}

await db.close(); // ferme la connexion, sinon le script ne se termine pas
