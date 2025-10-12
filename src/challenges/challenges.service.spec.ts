import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesService } from './challenges.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { FunnelStage, PublishOption } from '@prisma/client';

type CreateChallengeDto = {
  id?: string;
  name: string;
  theme: string;
  publishOption: PublishOption;
  startDate: Date;
  endDate: Date;
  corporationId: string;
};

type UpdateChallengeDto = Partial<CreateChallengeDto>;

const mockChallenge = {
  id: 'challenge-1',
  name: 'Challenge Teste',
  theme: 'Tecnologia',
  publishOption: PublishOption.PUBLIC,
  startDate: new Date(),
  endDate: new Date(),
  corporationId: 'corp-1',
};

describe('ChallengesService', () => {
  let service: ChallengesService;
  let prisma: any; // forçando any para poder usar mockResolvedValue

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChallengesService,
        {
          provide: PrismaService,
          useValue: {
            challenge: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            connection: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ChallengesService>(ChallengesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve criar um challenge', async () => {
    const dto = { name: 'Challenge Teste' };
    prisma.challenge.create.mockResolvedValue({ id: '1', ...dto });

    const result = await service.create(dto as any, 'corp1');
    expect(result).toEqual({ id: '1', name: 'Challenge Teste' });
    expect(prisma.challenge.create).toHaveBeenCalled();
  });

  it('deve listar challenges por corporação', async () => {
    prisma.challenge.findMany.mockResolvedValue([{ id: '1' }]);
    const result = await service.findAllByEnterprise('corp1');
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve listar challenges públicos', async () => {
    prisma.challenge.findMany.mockResolvedValue([{ id: '1', name: 'Challenge Público' }]);
    const result = await service.findAllPublics();
    expect(result).toEqual([{ id: '1', name: 'Challenge Público' }]);
  });

  it('deve retornar um challenge por id', async () => {
    prisma.challenge.findUnique.mockResolvedValue({ id: '1', name: 'Challenge' });
    const result = await service.findOne('1', true, 'corp1');
    expect(result).toEqual({ id: '1', name: 'Challenge' });
  });

  it('deve lançar erro se challenge não existir em findOne', async () => {
    prisma.challenge.findUnique.mockResolvedValue(null);
    await expect(service.findOne('99', false, 'corp1')).rejects.toThrow(NotFoundException);
  });

  it('deve atualizar um challenge', async () => {
    prisma.challenge.update.mockResolvedValue({ id: '1', name: 'Atualizado' });
    const result = await service.update('1', { name: 'Atualizado' } as any);
    expect(result).toEqual({ id: '1', name: 'Atualizado' });
  });

  it('deve lançar erro se challenge não existir ao atualizar', async () => {
    prisma.challenge.update.mockRejectedValue(new Error());
    await expect(service.update('99', {} as any)).rejects.toThrow(NotFoundException);
  });

  it('deve remover um challenge', async () => {
    prisma.challenge.delete.mockResolvedValue({ id: '1' });
    const result = await service.remove('1');
    expect(result).toEqual({ id: '1' });
  });

  it('deve lançar erro se challenge não existir ao remover', async () => {
    prisma.challenge.delete.mockRejectedValue(new Error());
    await expect(service.remove('99')).rejects.toThrow(NotFoundException);
  });

  it('deve contar startups conectadas', async () => {
    prisma.connection.findMany.mockResolvedValue([{ startupId: 's1' }, { startupId: 's2' }, { startupId: 's1' }]);
    const result = await service.contarStartupsConectadas('corp1');
    expect(result).toBe(2);
  });

  it('deve contar total de challenges criados', async () => {
    prisma.challenge.count.mockResolvedValue(5);
    const result = await service.countTotalCriados('corp1');
    expect(result).toBe(5);
  });

  it('deve contar challenges concluídos', async () => {
    prisma.challenge.count.mockResolvedValue(3);
    const result = await service.countConcluidos(true, 'corp1');
    expect(result).toBe(3);
    expect(prisma.challenge.count).toHaveBeenCalledWith({
      where: { corporationId: 'corp1', status: FunnelStage.EXPERIMENTATION },
    });
  });

  it('deve contar challenges pendentes', async () => {
    prisma.challenge.count.mockResolvedValue(2);
    const result = await service.countConcluidos(false, 'corp1');
    expect(result).toBe(2);
    expect(prisma.challenge.count).toHaveBeenCalledWith({
      where: { corporationId: 'corp1', status: { not: FunnelStage.EXPERIMENTATION } },
    });
  });

  it('deve contar challenges públicos', async () => {
    prisma.challenge.count.mockResolvedValue(4);
    const result = await service.countVisibilidade(PublishOption.PUBLIC, 'corp1');
    expect(result).toBe(4);
  });

  it('deve contar challenges privados', async () => {
    prisma.challenge.count.mockResolvedValue(6);
    const result = await service.countVisibilidade(PublishOption.RESTRICTED, 'corp1');
    expect(result).toBe(6);
  });

  it('deve retornar estatísticas completas', async () => {
    jest.spyOn(service, 'contarStartupsConectadas').mockResolvedValue(2);
    jest.spyOn(service, 'countTotalCriados').mockResolvedValue(5);
    jest.spyOn(service, 'countConcluidos').mockResolvedValueOnce(3).mockResolvedValueOnce(2);
    jest.spyOn(service, 'countVisibilidade').mockResolvedValueOnce(4).mockResolvedValueOnce(6);

    const result = await service.getEstatisticasChallenges('corp1');

    expect(result).toEqual({
      startupsConectadas: 2,
      totalCriados: 5,
      concluidos: 3,
      pendentes: 2,
      publicos: 4,
      privados: 6,
    });
  });
});
 