import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { AdminService } from './admin.service.js';

@ApiTags('admin')
@Controller('api/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Liste des profils (réservé aux administrateurs)
  @Get('utilisateurs')
  listerUtilisateurs(@Session() session: UserSession) {
    this.adminService.verifierAdmin(session.user.email);
    return this.adminService.listerUtilisateurs();
  }

  // Suppression d'un profil (réservé aux administrateurs)
  @Delete('utilisateurs/:id')
  supprimerUtilisateur(
    @Session() session: UserSession,
    @Param('id', ParseIntPipe) id: number,
  ) {
    this.adminService.verifierAdmin(session.user.email);
    return this.adminService.supprimerUtilisateur(id, session.user.email);
  }

  // Débloque tous les animaux et trophées pour l'administrateur connecté
  @Post('debloquer-tout')
  @HttpCode(200)
  debloquerTout(@Session() session: UserSession) {
    this.adminService.verifierAdmin(session.user.email);
    return this.adminService.debloquerTout(Number(session.user.id));
  }
}
