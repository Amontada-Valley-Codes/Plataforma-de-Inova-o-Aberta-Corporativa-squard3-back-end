import { Module } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { DesafiosController } from './desafios.controller';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaModule } from '../prisma/prisma.module';


@Module({
  imports:[PrismaModule],
  controllers: [DesafiosController],
  providers: [DesafiosService],
  exports: [DesafiosService]
})
export class DesafiosModule {}
