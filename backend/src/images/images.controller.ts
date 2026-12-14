import { Controller, Get, Header, NotFoundException, Param, StreamableFile } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { db } from '../prisma/db.js';

@ApiTags('images')
@Controller('api/images')
export class ImagesController {
  // Public : les <Image> de React Native n'envoient pas le cookie de session
  @AllowAnonymous()
  @Get(':cle')
  // Green-IT : le navigateur ou le téléphone garde l'image un jour au lieu de la retélécharger
  @Header('Cache-Control', 'public, max-age=86400')
  async findOne(@Param('cle') cle: string) {
    const image = await db.orm.public.Image.where({ cle }).first();
    if (!image) throw new NotFoundException('Image introuvable');
    return new StreamableFile(Buffer.from(image.contenu), { type: image.typeMime });
  }
}
