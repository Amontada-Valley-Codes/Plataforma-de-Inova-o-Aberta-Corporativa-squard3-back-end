import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { ChallengesModule } from '../challenges/challenges.module';
import { EnterpriseModule } from '../enterprise/enterprise.module';
import { StartupsModule } from '../startups/startups.module';
import { UserModule } from '../user/user.module';

@Module({
  imports:[ChallengesModule,EnterpriseModule, StartupsModule, UserModule],
  controllers: [DashboardController]
})
export class DashboardModule {}
