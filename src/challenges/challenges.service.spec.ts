import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesService } from './challenges.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { FunnelStage, PublishOption } from '@prisma/client';

const prismaMock = {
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
};

describe('ChallengesService', () => {
  let service: ChallengesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChallengesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ChallengesService>(ChallengesService);
    jest.clearAllMocks();
  });

  it('deve criar um desafio', async () => {
    const dto = { name: 'Teste', startDate: '2025-01-01', endDate: '2025-01-10', sector: 'AGRO', description: 'desc', publishOption: PublishOption.PUBLIC };
    prismaMock.challenge.create.mockResolvedValue({ id: '1', ...dto, status: FunnelStage.GENERATION, corporationId: 'corp1', userId: 'user1' });

    const result = await service.create(dto as any, 'corp1', 'user1');
    expect(prismaMock.challenge.create).toHaveBeenCalled();
    expect(result.id).toBe('1');
  });

  it('deve buscar um desafio (findOne) e lançar NotFoundException se não existir', async () => {
    const mockChallenge = { id: '1', name: 'Teste', corporationId: 'corp1' };
    prismaMock.challenge.findUnique.mockResolvedValueOnce(mockChallenge);
    let result = await service.findOne('1', false, 'corp1');
    expect(result).toEqual(mockChallenge);

    prismaMock.challenge.findUnique.mockResolvedValueOnce(null);
    await expect(service.findOne('999', false, 'corp1')).rejects.toThrow(NotFoundException);
  });

  it('deve atualizar um desafio', async () => {
    prismaMock.challenge.findUnique.mockResolvedValue({ id: '1' });
    prismaMock.challenge.update.mockResolvedValue({ id: '1', name: 'Novo' });

    const result = await service.update('1', { name: 'Novo' });
    expect(prismaMock.challenge.update).toHaveBeenCalled();
    expect(result).toEqual({ id: '1', name: 'Novo' });
  });

  it('deve retornar undefined se o desafio não existir no update', async () => {
    prismaMock.challenge.findUnique.mockResolvedValue(null);
    const result = await service.update('999', {});
    expect(result).toBeUndefined();
    expect(prismaMock.challenge.update).not.toHaveBeenCalled();
  });

  it('deve lançar erro ao deletar desafio inexistente', async () => {
    prismaMock.challenge.delete.mockRejectedValue(new Error());
    await expect(service.remove('999')).rejects.toThrow(NotFoundException);
  });

  it('deve deletar um desafio existente', async () => {
    prismaMock.challenge.delete.mockResolvedValue({ id: '1' });
    const result = await service.remove('1');
    expect(result).toEqual({ id: '1' });
  });

  it('deve buscar desafios paginados', async () => {
    prismaMock.challenge.findMany.mockResolvedValue([]);
    const result = await service.findChallengesPaginated(1, 10);
    expect(result).toEqual([]);
  });

  it('deve contar startups conectadas', async () => {
    prismaMock.connection.findMany.mockResolvedValue([{ startupId: 's1' }, { startupId: 's1' }, { startupId: 's2' }]);
    const result = await service.contarStartupsConectadas('corp1');
    expect(result).toBe(2);
  });

  it('deve retornar estatísticas completas', async () => {
    prismaMock.connection.findMany.mockResolvedValue([]);
    prismaMock.challenge.count.mockResolvedValue(5);

    const result = await service.getEstatisticasChallenges('corp1');
    expect(result.totalCriados).toBe(5);
    expect(result.startupsConectadas).toBe(0);
    expect(result.concluidos).toBe(5);
    expect(result.pendentes).toBe(5);
    expect(result.publicos).toBe(5);
    expect(result.privados).toBe(5);
  });

  it('deve atualizar status do desafio', async () => {
    const challenge = { id: '1', status: FunnelStage.GENERATION };
    prismaMock.challenge.update.mockResolvedValue({ ...challenge, status: FunnelStage.EXPERIMENTATION });

    const result = await service.updateStatus('corp1', '1', FunnelStage.EXPERIMENTATION);
    expect(result.status).toBe(FunnelStage.EXPERIMENTATION);
  });

  it('deve retornar board completo com e sem limite', async () => {
    const mockChallenges = [{ id: '1', status: FunnelStage.GENERATION }];
    prismaMock.challenge.findMany.mockResolvedValue(mockChallenges);

    let result = await service.getBoard('corp1');
    expect(result[FunnelStage.GENERATION]).toEqual(mockChallenges);

    result = await service.getBoard('corp1', 1);
    expect(result[FunnelStage.GENERATION]).toEqual(mockChallenges);
  });

  it('deve retornar coluna paginada', async () => {
    prismaMock.challenge.findMany.mockResolvedValue([{ id: '1' }]);
    const result = await service.getPaginatedColumn('corp1', FunnelStage.GENERATION, 1, 0);
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve retornar desafios públicos com logo', async () => {
    prismaMock.challenge.findMany.mockResolvedValue([{
      id: '1',
      name: 'Teste',
      startDate: new Date(),
      endDate: new Date(),
      sector: 'AGRO',
      description: 'desc',
      status: FunnelStage.GENERATION,
      corporationId: 'corp1',
      corporation: { tradingName: 'Corp', logo: [{ url: 'url', public_id: 'id' }] }
    }]);

    const result = await service.findAllPublics();
    expect(result[0].corporation.logo[0].url).toBe('url');
  });

  it('deve entrar no catch do update', async () => {
    prismaMock.challenge.findUnique.mockRejectedValue(new Error('Erro forçado'));
    const result = await service.update('1', { name: 'Teste' });
    expect(result).toBeUndefined(); // só para cobrir o catch
  });

});
