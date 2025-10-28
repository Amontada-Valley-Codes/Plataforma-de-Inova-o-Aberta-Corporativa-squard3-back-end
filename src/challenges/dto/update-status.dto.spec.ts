import { Test, TestingModule } from '@nestjs/testing';
import { validate } from 'class-validator';
import { UpdateStatusDto } from './update-status.dto';
import { FunnelStage } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ChallengesService } from '../challenges.service';

// 🧩 Mock do Prisma (no mesmo padrão do resto do projeto)
const PrismaServiceMock = {
  challenge: {
    update: jest.fn(),
  },
} as unknown as PrismaService;

describe('UpdateStatusDto e ChallengeService', () => {
  let service: ChallengesService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChallengesService,
        { provide: PrismaService, useValue: PrismaServiceMock },
      ],
    }).compile();

    service = module.get<ChallengesService>(ChallengesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // 🧠 Parte 1 — Testa a validação do DTO
  describe('UpdateStatusDto', () => {
    it('deve ser válido quando status for um valor válido do enum FunnelStage', async () => {
      const dto = new UpdateStatusDto();
      dto.status = FunnelStage.PRE_SCREENING;

      const erros = await validate(dto);
      expect(erros.length).toBe(0);
    });

    it('deve ser inválido quando status for um valor inválido', async () => {
      const dto = new UpdateStatusDto() as any;
      dto.status = 'INVALIDO';

      const erros = await validate(dto);
      expect(erros.length).toBeGreaterThan(0);
      expect(erros[0].constraints?.isEnum).toBeDefined();
    });

    it('deve ser inválido quando status estiver ausente', async () => {
      const dto = new UpdateStatusDto(); // sem status
      const erros = await validate(dto);

      expect(erros.length).toBeGreaterThan(0);
      expect(erros[0].constraints?.isEnum).toBeDefined();
    });
  });

  // 🧠 Parte 2 — Testa integração com ChallengesService (mock do Prisma)
  describe('ChallengesService.updateStatus()', () => {
    it('deve atualizar o status com sucesso', async () => {
      const respostaMock = { id: '1', status: FunnelStage.PRE_SCREENING };
      (prisma.challenge.update as jest.Mock).mockResolvedValue(respostaMock);

      const resultado = await service.updateStatus(
        'corp123',
        '1',
        FunnelStage.PRE_SCREENING,
      );

      expect(prisma.challenge.update).toHaveBeenCalledWith({
        where: { id: '1', corporationId: 'corp123' },
        data: { status: FunnelStage.PRE_SCREENING },
      });

      expect(resultado).toEqual(respostaMock);
    });

    it('deve lançar erro se o Prisma falhar', async () => {
      (prisma.challenge.update as jest.Mock).mockRejectedValue(
        new Error('Erro no banco de dados'),
      );

      await expect(
        service.updateStatus('corp123', '1', FunnelStage.GENERATION),
      ).rejects.toThrow('Erro no banco de dados');
    });
  });
});
