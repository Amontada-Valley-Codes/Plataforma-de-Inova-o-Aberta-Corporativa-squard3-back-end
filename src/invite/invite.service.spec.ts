import { Test, TestingModule } from '@nestjs/testing';
import { InviteService } from './invite.service';
import { MailerService } from '@nestjs-modules/mailer';
import { EmpresasService } from '../empresas/empresas.service';
import { BadRequestException } from '@nestjs/common';
import { Role } from '@prisma/client';

jest.mock('jsonwebtoken', () => ({
    sign: jest.fn(() => 'fake-jwt-token'),
}));

describe('InviteService', () => {
    let service: InviteService;
    let mailerService: { sendMail: jest.Mock };
    let empresasService: { pegarEmpresa: jest.Mock };

    const OLD_ENV = process.env;

    beforeEach(async () => {
        process.env = { ...OLD_ENV };
        process.env.SECRET_KEY = 'super-secret';
        process.env.FRONT_END_URL = 'frontend.com';

        mailerService = { sendMail: jest.fn().mockResolvedValue(true) };
        empresasService = { pegarEmpresa: jest.fn().mockResolvedValue({ nome: 'CorpX' }) };

        jest.spyOn(console, 'log').mockImplementation(() => { });

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                InviteService,
                { provide: MailerService, useValue: mailerService },
                { provide: EmpresasService, useValue: empresasService },
            ],
        }).compile();

        service = module.get<InviteService>(InviteService);
    });

    afterEach(() => {
        jest.clearAllMocks();
        process.env = OLD_ENV;
    });

    it('deve gerar invite link e enviar email (caminho feliz)', async () => {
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
        expect(result).toEqual({
            inviteLink: 'https://frontend.com/register?token=fake-jwt-token',
        });
    });

    it('deve lançar erro se SECRET_KEY não estiver definida', async () => {
        delete process.env.SECRET_KEY;

        await expect(
            service.generateInvite('user@test.com', Role.ADMIN, 'corp123'),
        ).rejects.toThrow('SECRET_KEY não está definida');
    })

    it('deve lançar BadRequestException se falhar ao enviar e-mail', async () => {
        mailerService.sendMail.mockRejectedValue(new Error('falha smtp'));

        await expect(
            service.generateInvite('user@test.com', Role.ADMIN, 'corp123'),
        ).rejects.toThrow(BadRequestException);

        expect(mailerService.sendMail).toHaveBeenCalled();
    });

    it('deve lançar erro se SECRET_KEY não estiver definida', async () => {
        process.env.SECRET_KEY = undefined as any;
        process.env.FRONT_END_URL = 'frontend.com';

        await expect(
            service.generateInvite('user@test.com', Role.ADMIN, 'corp123'),
        ).rejects.toThrow('SECRET_KEY não está definida');
    });
});
