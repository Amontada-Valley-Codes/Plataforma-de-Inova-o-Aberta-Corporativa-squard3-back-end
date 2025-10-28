import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { PrismaService } from '../prisma/prisma.service';
import { FunnelStage, PublishOption } from '@prisma/client';

describe('ChallengesService', () => {
  let service: ChallengesService;
  let prismaMock: any;

  beforeEach(async () => {
    prismaMock = {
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChallengesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ChallengesService>(ChallengesService);
  });

  describe('create', () => {
    it('should create a challenge', async () => {
      const dto = { name: 'Challenge 1' } as any;
      prismaMock.challenge.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.create(dto, 'corp1');

      expect(prismaMock.challenge.create).toHaveBeenCalledWith({
        data: { ...dto, corporationId: 'corp1' },
      });
      expect(result.id).toBe('1');
    });
  });

  describe('findAllByEnterprise', () => {
    it('should return challenges ordered by endDate', async () => {
      const mockChallenges = [{ id: '1' }];
      prismaMock.challenge.findMany.mockResolvedValue(mockChallenges);

      const result = await service.findAllByEnterprise('corp1');

      expect(prismaMock.challenge.findMany).toHaveBeenCalledWith({
        where: { corporationId: 'corp1' },
        orderBy: { endDate: 'asc' },
      });
      expect(result).toEqual(mockChallenges);
    });
  });

  describe('findByFunnel', () => {
    it('should group challenges by status', async () => {
      const challenges = [
        { id: '1', status: FunnelStage.IDEATION },
        { id: '2', status: FunnelStage.IDEATION },
        { id: '3', status: FunnelStage.EXPERIMENTATION },
      ];
      prismaMock.challenge.findMany.mockResolvedValue(challenges);

      const result = await service.findByFunnel('corp1');

      expect(prismaMock.challenge.findMany).toHaveBeenCalledWith({
        where: { corporationId: 'corp1' },
        include: {
          _count: { select: { comments: true, votes: true } },
        },
      });

      expect(result[FunnelStage.IDEATION]).toHaveLength(2);
      expect(result[FunnelStage.EXPERIMENTATION]).toHaveLength(1);
    });
  });

  describe('getBoard', () => {
    it('should return a board with challenges grouped by status and limited', async () => {
      const limit = 2;
      const mockChallenges = [{ id: '1', status: FunnelStage.GENERATION }];
      prismaMock.challenge.findMany.mockResolvedValue(mockChallenges);

      const result = await service.getBoard('corp1', limit);

      // Espera que para cada status, o findMany foi chamado
      expect(prismaMock.challenge.findMany).toHaveBeenCalled();

      // Para cada status, tem um array (mesmo que vazio)
      Object.values(FunnelStage).forEach(status => {
        expect(result[status]).toBeDefined();
        expect(Array.isArray(result[status])).toBe(true);
      });
    });
  });

  describe('getPaginatedColumn', () => {
    it('should return paginated challenges', async () => {
      const mockChallenges = [{ id: '1' }];
      prismaMock.challenge.findMany.mockResolvedValue(mockChallenges);

      const result = await service.getPaginatedColumn('corp1', FunnelStage.IDEATION, 10, 0);

      expect(prismaMock.challenge.findMany).toHaveBeenCalledWith({
        where: { status: FunnelStage.IDEATION, corporationId: 'corp1' },
        orderBy: { startDate: 'asc' },
        take: 10,
        skip: 0,
      });

      expect(result).toEqual(mockChallenges);
    });
  });

  describe('updateStatus', () => {
    it('should update the status of a challenge', async () => {
      const updatedChallenge = { id: '1', status: FunnelStage.EXPERIMENTATION };
      prismaMock.challenge.update.mockResolvedValue(updatedChallenge);

      const result = await service.updateStatus('corp1', '1', FunnelStage.EXPERIMENTATION);

      expect(prismaMock.challenge.update).toHaveBeenCalledWith({
        where: { id: '1', corporationId: 'corp1' },
        data: { status: FunnelStage.EXPERIMENTATION },
      });

      expect(result).toEqual(updatedChallenge);
    });
  });

  describe('findAllPublics', () => {
    it('should return all public challenges', async () => {
      const mockChallenges = [{ id: '1', publishOption: PublishOption.PUBLIC }];
      prismaMock.challenge.findMany.mockResolvedValue(mockChallenges);

      const result = await service.findAllPublics();

      expect(prismaMock.challenge.findMany).toHaveBeenCalledWith({
        where: { publishOption: PublishOption.PUBLIC },
        select: {
          id: true,
          name: true,
          theme: true,
          endDate: true,
          corporation: { select: { legalName: true } },
        },
        orderBy: { endDate: 'asc' },
      });

      expect(result).toEqual(mockChallenges);
    });
  });

  describe('findOne', () => {
    it('should return a challenge with details', async () => {
      const mockChallenge = {
        id: '1',
        corporation: { id: 'corp1', legalName: 'Corp', cnpj: '123', users: [] },
      };
      prismaMock.challenge.findUnique.mockResolvedValue(mockChallenge);

      const result = await service.findOne('1', true, 'corp1');

      expect(prismaMock.challenge.findUnique).toHaveBeenCalledWith({
        where: { id: '1', corporationId: 'corp1' },
        include: {
          corporation: {
            select: {
              id: true,
              legalName: true,
              cnpj: true,
              users: { select: { id: true, name: true, email: true, role: true } },
            },
          },
        },
      });

      expect(result).toEqual(mockChallenge);
    });

    it('should throw NotFoundException if challenge not found', async () => {
      prismaMock.challenge.findUnique.mockResolvedValue(null);

      await expect(service.findOne('invalid', false, 'corp1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a challenge', async () => {
      const dto = { name: 'Updated' };
      prismaMock.challenge.update.mockResolvedValue({ id: '1', ...dto });

      const result = await service.update('1', dto);

      expect(prismaMock.challenge.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: dto,
      });

      expect(result.name).toBe('Updated');
    });

    it('should throw NotFoundException if update fails', async () => {
      prismaMock.challenge.update.mockRejectedValue(new Error());

      await expect(service.update('invalid', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a challenge', async () => {
      prismaMock.challenge.delete.mockResolvedValue({ id: '1' });

      const result = await service.remove('1');

      expect(prismaMock.challenge.delete).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result.id).toBe('1');
    });

    it('should throw NotFoundException if remove fails', async () => {
      prismaMock.challenge.delete.mockRejectedValue(new Error());

      await expect(service.remove('invalid')).rejects.toThrow(NotFoundException);
    });
  });

  describe('contarStartupsConectadas', () => {
    it('should count unique startups connected', async () => {
      const connections = [{ startupId: 's1' }, { startupId: 's2' }, { startupId: 's1' }];
      prismaMock.connection.findMany.mockResolvedValue(connections);

      const result = await service.contarStartupsConectadas('corp1');

      expect(prismaMock.connection.findMany).toHaveBeenCalledWith({
        where: { challenge: { corporationId: 'corp1' } },
        select: { startupId: true },
      });
      expect(result).toBe(2);
    });
  });

  describe('countTotalCriados', () => {
    it('should count total created challenges', async () => {
      prismaMock.challenge.count.mockResolvedValue(5);

      const result = await service.countTotalCriados('corp1');

      expect(prismaMock.challenge.count).toHaveBeenCalledWith({
        where: { corporationId: 'corp1' },
      });
      expect(result).toBe(5);
    });
  });

  describe('countConcluidos', () => {
    it('should count concluded challenges', async () => {
      prismaMock.challenge.count.mockResolvedValue(3);

      const result = await service.countConcluidos(true, 'corp1');

      expect(prismaMock.challenge.count).toHaveBeenCalledWith({
        where: { corporationId: 'corp1', status: FunnelStage.EXPERIMENTATION },
      });
      expect(result).toBe(3);
    });

    it('should count pending challenges', async () => {
      prismaMock.challenge.count.mockResolvedValue(7);

      const result = await service.countConcluidos(false, 'corp1');

      expect(prismaMock.challenge.count).toHaveBeenCalledWith({
        where: { corporationId: 'corp1', status: { not: FunnelStage.EXPERIMENTATION } },
      });
      expect(result).toBe(7);
    });
  });

  describe('countVisibilidade', () => {
    it('should count public challenges', async () => {
      prismaMock.challenge.count.mockResolvedValue(4);

      const result = await service.countVisibilidade(PublishOption.PUBLIC, 'corp1');

      expect(prismaMock.challenge.count).toHaveBeenCalledWith({
        where: { corporationId: 'corp1', publishOption: PublishOption.PUBLIC },
      });
      expect(result).toBe(4);
    });

    it('should count restricted challenges', async () => {
      prismaMock.challenge.count.mockResolvedValue(6);

      const result = await service.countVisibilidade(PublishOption.RESTRICTED, 'corp1');

      expect(prismaMock.challenge.count).toHaveBeenCalledWith({
        where: { corporationId: 'corp1', publishOption: PublishOption.RESTRICTED },
      });
      expect(result).toBe(6);
    });
  });

  describe('getEstatisticasChallenges', () => {
    it('should return all statistics in parallel', async () => {
      prismaMock.connection.findMany.mockResolvedValue([{ startupId: 's1' }, { startupId: 's2' }]);
      prismaMock.challenge.count
        .mockResolvedValueOnce(2) // totalCriados
        .mockResolvedValueOnce(3) // concluidos
        .mockResolvedValueOnce(5) // pendentes
        .mockResolvedValueOnce(7) // publicos
        .mockResolvedValueOnce(1); // privados

      // Para contar startups conectadas, força para retornar 2 únicos
      jest.spyOn(service, 'contarStartupsConectadas').mockResolvedValue(2);
      jest.spyOn(service, 'countTotalCriados').mockResolvedValue(10);
      jest.spyOn(service, 'countConcluidos').mockImplementation((isConcluido) => {
        if (isConcluido) return Promise.resolve(3);
        return Promise.resolve(5);
      });
      jest.spyOn(service, 'countVisibilidade').mockImplementation((status) => {
        if (status === PublishOption.PUBLIC) return Promise.resolve(7);
        return Promise.resolve(1);
      });

      const stats = await service.getEstatisticasChallenges('corp1');

      expect(stats).toEqual({
        startupsConectadas: 2,
        totalCriados: 10,
        concluidos: 3,
        pendentes: 5,
        publicos: 7,
        privados: 1,
      });
    });
  });
});