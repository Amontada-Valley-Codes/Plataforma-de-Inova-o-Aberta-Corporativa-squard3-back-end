import { BadRequestException, Injectable } from '@nestjs/common';
import { sign, verify } from 'jsonwebtoken';
import { Resend } from 'resend';
import { UserRole } from '@prisma/client';
import { EnterpriseService } from '../enterprise/enterprise.service';

interface InvitePayload {
    email: string;
    role: UserRole;
    corporationId: string;
}

@Injectable()
export class InviteService {
    private resend: Resend;

    constructor(private empresa: EnterpriseService) {
        this.resend = new Resend(process.env.RESEND_API_KEY);
    }

    async generateInvite(email: string, role: UserRole, corporationId: string) {
        const jwtSecret = process.env.SECRET_KEY;
        const FRONT_END_URL = process.env.FRONT_END_URL;

        if (!jwtSecret) {
            throw new Error('SECRET_KEY não está definida');
        }

        const token = sign(
            { email, role, corporationId },
            jwtSecret,
            { expiresIn: '15m' },
        );

        const inviteLink = `${FRONT_END_URL || 'http://localhost:3000'}/register?token=${token}`;
        const corporation = corporationId ? await this.empresa.pegarEmpresa(corporationId) : null;

        try {
            await this.resend.emails.send({
                from: 'onboarding@resend.dev', // Domínio validado no Resend
                to: email,
                subject: 'Convite para se cadastrar 🚀',
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;">
              <div style="background-color: #f4f4f4; padding: 20px; text-align: center;">
                  <h1 style="color: #333;">Convite Especial para Você!</h1>
              </div>
              <div style="padding: 20px; text-align: center;">
                  <p style="font-size: 16px; color: #555;">Olá,</p>
                  <p style="font-size: 18px; color: #333;">Você foi convidado(a) para se juntar à plataforma da <b>TOPIC</b> ${corporation ? `pela a ${corporation.legalName}` : ''}.</p>
                  <p style="font-size: 16px; color: #555;">Use o link abaixo para criar sua conta e começar a explorar:</p>
                  <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; margin: 20px 0; font-size: 18px; color: #fff; background-color: #007bff; border-radius: 5px; text-decoration: none;">
                      Acessar a plataforma
                  </a>
                  <p style="font-size: 14px; color: #888;">Este link é pessoal e expira em 15 minutos.</p>
              </div>
              <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 12px; color: #999;">
                  <p>Se você não solicitou este convite, por favor, ignore este e-mail.</p>
              </div>
          </div>
        `,
            });
        } catch (err) {
            console.error(err);
            throw new BadRequestException('Falha ao enviar e-mail: ' + err);
        }

        return {
            message: 'Convite enviado com sucesso',
            inviteLink,
        };

    }

    async validateInviteToken(token: string): Promise<InvitePayload> {
        const jwtSecret = process.env.SECRET_KEY;

        if (!jwtSecret) {
            throw new Error('SECRET_KEY não está definida');
        }

        try {
            const payload = verify(token, jwtSecret) as InvitePayload;
            return payload;
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                throw new BadRequestException('O convite expirou.');
            }
            if (error.name === 'JsonWebTokenError') {
                throw new BadRequestException('Token de convite inválido.');
            }
            throw new BadRequestException('Falha na validação do token.');
        }
    }
}
