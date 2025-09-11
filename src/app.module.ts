import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { EmpresasModule } from './empresas/empresas.module';

@Module({
  imports: [PrismaModule, EmpresasModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
