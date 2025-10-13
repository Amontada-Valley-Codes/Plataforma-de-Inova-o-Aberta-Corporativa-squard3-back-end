import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { ChallengesModule } from '../challenges/challenges.module';
import { EnterpriseModule } from '../enterprise/enterprise.module';

@Module({
  imports:[ChallengesModule,EnterpriseModule],
  controllers: [DashboardController]
})
export class DashboardModule {}
