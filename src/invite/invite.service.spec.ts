import { Test, TestingModule } from '@nestjs/testing';
import { InviteService } from './invite.service';
import { EmpresasService } from '../empresas/empresas.service';
import { MailerService } from '@nestjs-modules/mailer';
import { Role } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';

// Mock manual do JWT
jest.mock('jsonwebtoken', () => ({
    sign: jest.fn(() => 'fake-jwt-token'),
}));
import * as jwt from 'jsonwebtoken';

describe('InviteService', () => {
    let service: InviteService;
    let empresasService: jest.Mocked<EmpresasService>;
    let mailerService: jest.Mocked<MailerService>;

    beforeAll(() => {
        process.env.FRONT_END_URL = 'frontend.com';
        process.env.SECRET_KEY = 'fake-secret';
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                InviteService,
                { provide: EmpresasService, useValue: { pegarEmpresa: jest.fn() } },
                { provide: MailerService, useValue: { sendMail: jest.fn() } },
            ],
        }).compile();

        service = module.get<InviteService>(InviteService);
        empresasService = module.get(EmpresasService);
        mailerService = module.get(MailerService);
    });

    it('deve gerar invite link e enviar email (caminho feliz)', async () => {
        empresasService.pegarEmpresa.mockResolvedValue({ id: 'corp123', nomeLegal: 'CorpX' } as any);
        mailerService.sendMail.mockResolvedValue(true as any);

        const result = await service.generateInvite('user@test.com', Role.ADMIN, 'corp123');

        expect(empresasService.pegarEmpresa).toHaveBeenCalledWith('corp123');
        expect(mailerService.sendMail).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'user@test.com',
                subject: expect.stringContaining('Convite'),
                text: expect.stringContaining('https://frontend.com/register?token=fake-jwt-token'),
                html: expect.stringContaining('CorpX'),
            }),
        );
        expect(result).toEqual({ inviteLink: 'https://frontend.com/register?token=fake-jwt-token' });
    });

    it('deve lidar com empresa não existente sem lançar erro', async () => {
        empresasService.pegarEmpresa.mockResolvedValue(null as any);

        const result = await service.generateInvite('user@test.com', Role.ADMIN, 'corp123');

        // Ainda retorna o inviteLink mesmo sem empresa
        expect(result).toEqual({
            inviteLink: 'https://frontend.com/register?token=fake-jwt-token',
        });
    });

    it('deve lançar erro se envio de email falhar', async () => {
        empresasService.pegarEmpresa.mockResolvedValue({ id: 'corp123', nomeLegal: 'CorpX' } as any);
        mailerService.sendMail.mockRejectedValue(new Error('Falha no envio'));

        await expect(service.generateInvite('user@test.com', Role.ADMIN, 'corp123')).rejects.toThrow(
            BadRequestException,
        );
    });
    it('deve lançar erro se SECRET_KEY não estiver definida', async () => {
        // Remove a variável de ambiente temporariamente
        const originalSecret = process.env.SECRET_KEY;
        delete process.env.SECRET_KEY;

        await expect(
            service.generateInvite('user@test.com', Role.ADMIN, 'corp123')
        ).rejects.toThrow('SECRET_KEY não está definida');

        // Restaura a variável para os outros testes
        process.env.SECRET_KEY = originalSecret;
    });

});
