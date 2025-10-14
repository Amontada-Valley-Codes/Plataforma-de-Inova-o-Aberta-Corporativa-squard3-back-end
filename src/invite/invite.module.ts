import { Module } from '@nestjs/common';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';
import { EnterpriseModule } from '../enterprise/enterprise.module';

@Module({
  imports:[EnterpriseModule],
  providers: [InviteService],
  controllers: [InviteController]
})
export class InviteModule {}
