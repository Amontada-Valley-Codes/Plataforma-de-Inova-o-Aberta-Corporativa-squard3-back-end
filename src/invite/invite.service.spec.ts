import { Test, TestingModule } from '@nestjs/testing';
import { InviteService } from './invite.service';
import { EnterpriseService } from '../enterprise/enterprise.service';
import { MailerService } from '@nestjs-modules/mailer';
import { UserRole } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';

// Mock manual do JWT
jest.mock('jsonwebtoken', () => ({
    sign: jest.fn(() => 'fake-jwt-token'),
}));
import * as jwt from 'jsonwebtoken';

describe('InviteService', () => {
    let service: InviteService;
    let enterpriseService: jest.Mocked<EnterpriseService>;
    let mailerService: jest.Mocked<MailerService>;

    beforeAll(() => {
        process.env.FRONT_END_URL = 'frontend.com';
        process.env.SECRET_KEY = 'fake-secret';
    });

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                InviteService,
                { provide: EnterpriseService, useValue: { pegarEmpresa: jest.fn() } },
                { provide: MailerService, useValue: { sendMail: jest.fn() } },
            ],
        }).compile();

        service = module.get<InviteService>(InviteService);
        enterpriseService = module.get(EnterpriseService);
        mailerService = module.get(MailerService);
    });

    it('deve gerar invite link e enviar email (caminho feliz)', async () => {
        enterpriseService.pegarEmpresa.mockResolvedValue({ id: 'corp123', legalName: 'CorpX' } as any);
        mailerService.sendMail.mockResolvedValue(true as any);

        const result = await service.generateInviteByEmail('user@test.com', UserRole.ADMIN, 'corp123');

        expect(enterpriseService.pegarEmpresa).toHaveBeenCalledWith('corp123');
        expect(mailerService.sendMail).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'user@test.com',
                subject: "Convite para se cadastrar 🚀",
                text: expect.stringContaining('frontend.com/register?token=fake-jwt-token'),
                html: expect.stringContaining('CorpX'),
            }),
        );
        expect(result).toEqual({ inviteLink: 'frontend.com/register?token=fake-jwt-token' });
    });

    it('deve lidar com empresa não existente sem lançar erro', async () => {
        enterpriseService.pegarEmpresa.mockResolvedValue(null as any);

        const result = await service.generateInviteByEmail('user@test.com', UserRole.ADMIN, 'corp123');

        // Ainda retorna o inviteLink mesmo sem empresa
        expect(result).toEqual({
            inviteLink: 'frontend.com/register?token=fake-jwt-token',
        });
    });

    it('deve lançar erro se envio de email falhar', async () => {
        enterpriseService.pegarEmpresa.mockResolvedValue({ id: 'corp123', legalName: 'CorpX' } as any);
        mailerService.sendMail.mockRejectedValue(new Error('Falha no envio'));

        await expect(service.generateInviteByEmail('user@test.com', UserRole.ADMIN, 'corp123')).rejects.toThrow(
            BadRequestException,
        );
    });
    it('deve lançar erro se SECRET_KEY não estiver definida', async () => {
        // Remove a variável de ambiente temporariamente
        const originalSecret = process.env.SECRET_KEY;
        delete process.env.SECRET_KEY;

        await expect(
            service.generateInviteByEmail('user@test.com', UserRole.ADMIN, 'corp123')
        ).rejects.toThrow('SECRET_KEY não está definida');

        // Restaura a variável para os outros testes
        process.env.SECRET_KEY = originalSecret;
    });

});
