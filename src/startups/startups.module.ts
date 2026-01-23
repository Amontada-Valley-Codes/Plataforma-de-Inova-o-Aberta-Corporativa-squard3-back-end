import { Module } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { StartupsController } from './startups.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { CloudinaryService } from './cloudinary.service';

@Module({
  imports:[PrismaModule],
  providers: [StartupsService, CloudinaryService],
  controllers: [StartupsController],
  exports: [StartupsService], 
})
export class StartupsModule {}
