import { Module } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { DesafiosController } from './desafios.controller';
import { PrismaService } from '../prisma/prisma.service';


@Module({
  imports:[],
  controllers: [DesafiosController],
  providers: [DesafiosService],
  exports: [DesafiosService]
})
export class DesafiosModule {}
