import { Test, TestingModule } from '@nestjs/testing';
import { VotesService } from './votes.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Vote } from '@prisma/client';

describe('VotesService', () => {
  let service: VotesService;
  let prisma: jest.Mocked<PrismaService>;

  const mockPrisma = {
    challenge: {
      findUnique: jest.fn(),
    },
    vote: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VotesService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<VotesService>(VotesService);
    prisma = module.get(PrismaService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um voto com sucesso', async () => {
      const userId = 'user-1';
      const challengeId = 'challenge-1';

      mockPrisma.challenge.findUnique.mockResolvedValueOnce({ id: challengeId } as any);
      mockPrisma.vote.findUnique.mockResolvedValueOnce(null);
      mockPrisma.vote.create.mockResolvedValueOnce({ id: 'vote-1', userId, challengeId } as Vote);

      const result = await service.create({ challengeId }, userId);

      expect(mockPrisma.challenge.findUnique).toHaveBeenCalledWith({ where: { id: challengeId } });
      expect(mockPrisma.vote.findUnique).toHaveBeenCalledWith({
        where: { userId_challengeId: { userId, challengeId } },
      });
      expect(mockPrisma.vote.create).toHaveBeenCalledWith({
        data: { userId, challengeId },
      });
      expect(result).toEqual({ id: 'vote-1', userId, challengeId });
    });

    it('deve lançar NotFoundException se o desafio não existir', async () => {
      mockPrisma.challenge.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.create({ challengeId: 'not-found' }, 'user-1'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrisma.challenge.findUnique).toHaveBeenCalled();
    });

    it('deve lançar ConflictException se o voto já existir', async () => {
      const challengeId = 'challenge-1';
      const userId = 'user-1';

      mockPrisma.challenge.findUnique.mockResolvedValueOnce({ id: challengeId } as any);
      mockPrisma.vote.findUnique.mockResolvedValueOnce({ id: 'vote-1' } as Vote);

      await expect(
        service.create({ challengeId }, userId),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.vote.findUnique).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deve remover um voto com sucesso', async () => {
      const vote = { id: 'vote-1', userId: 'user-1', challengeId: 'challenge-1' } as Vote;

      mockPrisma.vote.findUnique.mockResolvedValueOnce(vote);
      mockPrisma.vote.delete.mockResolvedValueOnce(vote);

      const result = await service.remove('challenge-1', 'user-1');

      expect(mockPrisma.vote.findUnique).toHaveBeenCalledWith({
        where: { userId_challengeId: { userId: 'user-1', challengeId: 'challenge-1' } },
      });
      expect(mockPrisma.vote.delete).toHaveBeenCalledWith({ where: { id: 'vote-1' } });
      expect(result).toEqual(vote);
    });

    it('deve lançar NotFoundException se o voto não existir', async () => {
      mockPrisma.vote.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.remove('challenge-1', 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('countVotesByChallenge', () => {
    it('deve retornar a contagem de votos de um desafio', async () => {
      mockPrisma.vote.count.mockResolvedValueOnce(5);

      const result = await service.countVotesByChallenge('challenge-1');

      expect(mockPrisma.vote.count).toHaveBeenCalledWith({
        where: { challengeId: 'challenge-1' },
      });
      expect(result).toBe(5);
    });
  });
});
