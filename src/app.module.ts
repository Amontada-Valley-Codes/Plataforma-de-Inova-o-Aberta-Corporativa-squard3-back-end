import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { EmpresasModule } from './empresas/empresas.module';
import { InviteModule } from './invite/invite.module';
import { MailerModule } from '@nestjs-modules/mailer';

@Module({
  imports: [
     MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      },
      defaults: {
        from: '"Suporte" <no-reply@plataforma.com>',
      },
    }), PrismaModule, AuthModule, EmpresasModule, InviteModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
