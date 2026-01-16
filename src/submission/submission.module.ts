import { Module } from '@nestjs/common';
import { SubmissionService } from './submission.service';
import { SubmissionController } from './submission.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { FormModule } from 'src/form/form.module';

@Module({
  providers: [SubmissionService],
  controllers: [SubmissionController],
  imports:[PrismaModule]
})
export class SubmissionModule {}
