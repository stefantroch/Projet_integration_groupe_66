import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { db } from '../prisma/db.js';

// Les administrateurs sont listés dans la variable d'environnement ADMIN_EMAILS (séparés par des virgules).
// Aucune modification de la base : le rôle n'est pas stocké, il est lu à chaque requête.
export function emailsAdmin(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0);
}

export function estAdmin(email: string | null | undefined): boolean {
  return !!email && emailsAdmin().includes(email.toLowerCase());
}

@Injectable()
export class AdminService {
  // Refuse l'accès si l'email de la session n'est pas dans ADMIN_EMAILS
  verifierAdmin(email: string | null | undefined) {
    if (!estAdmin(email)) {
      throw new ForbiddenException('Réservé aux administrateurs');
    }
  }

  // Liste des profils avec leur progression
  async listerUtilisateurs() {
    const utilisateurs = await db.orm.public.Utilisateur.all();
    const captures = await db.orm.public.Capture.all();
    const debloques = await db.orm.public.AnimalDebloque.all();
    return utilisateurs.map((u) => ({
      idUtilisateur: u.idUtilisateur,
      pseudo: u.pseudo,
      email: u.email,
      role: estAdmin(u.email) ? 'admin' : 'user',
      nbCaptures: captures.filter((c) => c.idUtilisateur === u.idUtilisateur).length,
      nbAnimauxDebloques: debloques.filter((d) => d.idUtilisateur === u.idUtilisateur).length,
    }));
  }

  // Supprime un profil et toutes ses données liées (captures, trophées, animaux débloqués, sessions, comptes)
  async supprimerUtilisateur(idCible: number, emailAdmin: string | null | undefined) {
    const cible = await db.orm.public.Utilisateur.where({ idUtilisateur: idCible }).first();
    if (!cible) throw new NotFoundException('Utilisateur introuvable');
    if (cible.email.toLowerCase() === emailAdmin?.toLowerCase()) {
      throw new ForbiddenException('Un administrateur ne peut pas supprimer son propre compte');
    }
    if (estAdmin(cible.email)) {
      throw new ForbiddenException('Impossible de supprimer un autre administrateur');
    }

    // Les photos des captures sont supprimées du disque après la suppression en base
    const captures = await db.orm.public.Capture.where({ idUtilisateur: idCible }).all();
    const dossier = resolve(process.env.PHOTO_UPLOAD_DIR ?? 'uploads/photos');

    await db.transaction(async (tx) => {
      // Ces deux tables n'ont pas de suppression en cascade : on les vide avant l'utilisateur
      await tx.orm.public.Capture.where({ idUtilisateur: idCible }).delete();
      await tx.orm.public.TropheeUtilisateur.where({ idUtilisateur: idCible }).delete();
      // Les sessions, comptes et animaux débloqués sont supprimés en cascade
      await tx.orm.public.Utilisateur.where({ idUtilisateur: idCible }).delete();
    });

    for (const capture of captures) {
      await rm(join(dossier, capture.cheminPhoto), { force: true }).catch(() => undefined);
    }
    return { supprime: true };
  }

  // Débloque tous les animaux et tous les trophées pour l'utilisateur donné
  async debloquerTout(idUtilisateur: number) {
    const animaux = await db.orm.public.Animal.all();
    const trophees = await db.orm.public.Trophee.all();

    await db.transaction(async (tx) => {
      if (animaux.length > 0) {
        await tx.orm.public.AnimalDebloque.createAndCount(
          animaux.map((a) => ({ idUtilisateur, idAnimal: a.idAnimal })),
          { onConflict: 'skip', conflictOn: ['idUtilisateur', 'idAnimal'] },
        );
      }
      if (trophees.length > 0) {
        await tx.orm.public.TropheeUtilisateur.createAndCount(
          trophees.map((t) => ({ idUtilisateur, idTrophee: t.idTrophee })),
          { onConflict: 'skip', conflictOn: ['idUtilisateur', 'idTrophee'] },
        );
      }
    });
    return { animaux: animaux.length, trophees: trophees.length };
  }
}
