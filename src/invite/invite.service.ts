import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { sign } from 'jsonwebtoken';
import { Role } from '@prisma/client';

@Injectable()
export class InviteService {
    constructor(private readonly mailerService: MailerService) { }

    async generateInvite(email: string, role: Role, corporacaoId: string) {
        const jwtSecret = process.env.SECRET_KEY

        if (!jwtSecret) {
            throw new Error("SECRET_KEY não está definida")
        }
        const token = sign(
            { email, role, corporacaoId },
            jwtSecret,
            { expiresIn: '15m' },
        );

        const inviteLink = `https://meusite.com/register?token=${token}`;

        await this.mailerService.sendMail({
            to: email,
            subject: 'Convite para se cadastrar na Amontada Valley 🚀',
            text: `Você foi convidado! Use este link para se registrar: ${inviteLink}`,
            html: `
        <h2>Você foi convidado!</h2>
        <p>Acesse o link abaixo para completar seu cadastro:</p>
        <a href="${inviteLink}">${inviteLink}</a>
        <p><i>O link expira em 15 minutos.</i></p>
      `,
        });

        return { inviteLink };
    }
}
