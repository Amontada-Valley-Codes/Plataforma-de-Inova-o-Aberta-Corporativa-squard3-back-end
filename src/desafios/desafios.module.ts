import { Module } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { DesafiosController } from './desafios.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [DesafiosController],
  providers: [DesafiosService, PrismaService],
})
export class DesafiosModule {}
