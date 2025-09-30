import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DesafiosModule } from 'src/desafios/desafios.module';

@Module({
  imports:[DesafiosModule],
  controllers: [DashboardController]
})
export class DashboardModule {}
