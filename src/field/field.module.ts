import { Module } from '@nestjs/common';
import { FieldController } from './field.controller';
import { FieldService } from './field.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [FieldController],
  providers: [FieldService],
  imports:[PrismaModule]
})
export class FieldModule {}
