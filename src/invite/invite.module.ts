import { Module } from '@nestjs/common';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';
import { EmpresasModule } from '../empresas/empresas.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[EmpresasModule],
  providers: [InviteService],
  controllers: [InviteController]
})
export class InviteModule {}
