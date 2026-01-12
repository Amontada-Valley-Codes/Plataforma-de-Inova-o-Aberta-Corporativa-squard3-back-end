import { Module } from '@nestjs/common';
import { PocService } from './poc.service';
import { PocController } from './poc.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { FileModule } from '../file/file.module';

@Module({
  imports:[PrismaModule,FileModule],
  controllers: [PocController],
  providers: [PocService],
})
export class PocModule {}
