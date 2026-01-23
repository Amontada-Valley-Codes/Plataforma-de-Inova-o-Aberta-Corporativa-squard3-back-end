import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ChallengesModule } from './challenges/challenges.module';
import { AuthModule } from './auth/auth.module';
import { EnterpriseModule } from './enterprise/enterprise.module';
import { InviteModule } from './invite/invite.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StartupsModule } from './startups/startups.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UserModule } from './user/user.module';
import { CommentsModule } from './comments/comments.module';
import { VotesModule } from './votes/votes.module';
import { FileModule } from './file/file.module';
import { PocModule } from './poc/poc.module';
import { ProfileModule } from './profile/profile.module';
import { SubmissionModule } from './submission/submission.module';
import { FieldModule } from './field/field.module';
import { FormModule } from './form/form.module';
import { StrategicObjectiveModule } from './strategic-objective/strategic-objective.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        transport: {
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: {
            user: configService.get('EMAIL_USER'),
            pass: configService.get('EMAIL_PASS'),
          },
        },
        defaults: {
          from: `"Suporte" <${configService.get('EMAIL_USER')}>`,
        },
      }),
      inject: [ConfigService],

    }), PrismaModule, AuthModule, EnterpriseModule, InviteModule,StartupsModule, DashboardModule, UserModule, ChallengesModule, CommentsModule, VotesModule, FileModule, PocModule, ProfileModule, StrategicObjectiveModule, FormModule, FieldModule, SubmissionModule ],
  controllers: [],
  providers: [],
})
export class AppModule { }
