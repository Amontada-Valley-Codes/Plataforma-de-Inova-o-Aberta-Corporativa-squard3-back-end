import { Module } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { StartupsController } from './startups.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [StartupsService,PrismaService],
  controllers: [StartupsController],
  exports: [StartupsService], 
})
export class StartupsModule {}
