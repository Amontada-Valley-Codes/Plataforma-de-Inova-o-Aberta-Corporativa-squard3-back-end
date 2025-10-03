import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DesafiosModule } from '../desafios/desafios.module';
import { EmpresasModule } from '../empresas/empresas.module';

@Module({
  imports:[DesafiosModule,EmpresasModule],
  controllers: [DashboardController]
})
export class DashboardModule {}
