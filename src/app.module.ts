import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { StartupsModule } from './startups/startups.module';
import { DeshboardModule } from './deshboard/deshboard.module';

@Module({
  imports: [PrismaModule, StartupsModule, DeshboardModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
