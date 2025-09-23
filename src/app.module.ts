import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { DesafiosModule } from './desafios/desafios.module';

@Module({
  imports: [PrismaModule, DesafiosModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
