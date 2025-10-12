import { Module } from '@nestjs/common';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';
import { EnterpriseModule } from 'src/enterprise/enterprise.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports:[EnterpriseModule],
  providers: [InviteService],
  controllers: [InviteController]
})
export class InviteModule {}
