import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DesafiosModule } from 'src/desafios/desafios.module';
import { EmpresasModule } from 'src/empresas/empresas.module';

@Module({
  imports:[DesafiosModule,EmpresasModule],
  controllers: [DashboardController]
})
export class DashboardModule {}
