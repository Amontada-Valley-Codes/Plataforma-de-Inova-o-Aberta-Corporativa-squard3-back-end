import { BadRequestException, Injectable } from '@nestjs/common';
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


        try {
            await this.mailerService.sendMail({
                to: email,
                subject: 'Convite para se cadastrar 🚀',
                text: `Você foi convidado! Use este link para se registrar: ${inviteLink}`,
                html: `<p>Você foi convidado! Use este link para se registrar:</p>
               <a href="${inviteLink}">${inviteLink}</a>
               <p>O link expira em 15 minutos.</p>`,
            });
        } catch (err) {
            console.log(err)
            throw new BadRequestException('Falha ao enviar e-mail')
        }

        return { inviteLink };
    }
}
