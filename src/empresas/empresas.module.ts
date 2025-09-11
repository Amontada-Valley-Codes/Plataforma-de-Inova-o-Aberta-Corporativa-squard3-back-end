import { Module } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { EmpresasController } from './empresas.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [EmpresasService, PrismaService],
  controllers: [EmpresasController]
})
export class EmpresasModule {}
