import { db } from '../prisma/db.js';

// Nom du trophée accordé à la première capture (utilisé par PhotosService)
export const TROPHEE_PREMIERE_CAPTURE = 'Explorateur débutant';

// Les 4 badges du MVP. Leur `icone` correspond à une image de frontend/my-app/src/assets/badges/
const TROPHEES_MVP = [
  {
    nom: TROPHEE_PREMIERE_CAPTURE,
    description: 'Ta première capture !',
    conditionObtention: 'Débloquer 1 animal',
    icone: 'bronze',
  },
  {
    nom: 'Naturaliste',
    description: 'Tu commences à bien connaître la savane.',
    conditionObtention: 'Débloquer 2 animaux',
    icone: 'argent',
  },
  {
    nom: 'Expert animalier',
    description: 'Une collection bien avancée.',
    conditionObtention: 'Débloquer 3 animaux',
    icone: 'or',
  },
  {
    nom: 'Maître de la savane',
    description: 'Toute la collection MVP est complète.',
    conditionObtention: 'Débloquer les 5 animaux',
    icone: 'ultime',
  },
];

// Crée les trophées absents (identifiés par leur nom). Sans effet s'ils existent déjà.
export async function garantirTrophees(): Promise<void> {
  for (const trophee of TROPHEES_MVP) {
    const existe = await db.orm.public.Trophee.where({ nom: trophee.nom }).first();
    if (!existe) {
      await db.orm.public.Trophee.create(trophee);
    }
  }
}
