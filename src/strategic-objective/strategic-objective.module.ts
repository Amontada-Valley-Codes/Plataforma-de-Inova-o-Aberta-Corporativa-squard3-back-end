import { Module } from '@nestjs/common';
import { StrategicObjectiveService } from './strategic-objective.service';
import { StrategicObjectiveController } from './strategic-objective.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  controllers: [StrategicObjectiveController],
  providers: [StrategicObjectiveService],
})
export class StrategicObjectiveModule {}
