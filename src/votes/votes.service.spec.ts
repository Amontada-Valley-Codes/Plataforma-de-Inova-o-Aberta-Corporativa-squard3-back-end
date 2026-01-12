import { Test, TestingModule } from '@nestjs/testing';
import { VotesService } from './votes.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { CreateVoteDto } from './dto/create-vote.dto';

describe('VotesService', () => {
  let service: VotesService;
  let mockPrisma: any;

  beforeEach(async () => {
    mockPrisma = {
      comment: {
        findUnique: jest.fn(),
      },
      vote: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VotesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<VotesService>(VotesService);
  });

  describe('create', () => {
    it('deve criar um voto com sucesso', async () => {
      const dto: CreateVoteDto = { commentId: 'comment-1' };
      const userId = 'user-1';

      mockPrisma.comment.findUnique.mockResolvedValue({ id: dto.commentId });
      mockPrisma.vote.findUnique.mockResolvedValue(null);
      mockPrisma.vote.create.mockResolvedValue({ id: 'vote-1', ...dto, userId });

      const result = await service.create(dto, userId);

      expect(mockPrisma.comment.findUnique).toHaveBeenCalledWith({ where: { id: dto.commentId } });
      expect(mockPrisma.vote.findUnique).toHaveBeenCalledWith({ where: { userId_commentId: { userId, commentId: dto.commentId } } });
      expect(mockPrisma.vote.create).toHaveBeenCalledWith({ data: { userId, commentId: dto.commentId } });
      expect(result).toEqual({ id: 'vote-1', commentId: 'comment-1', userId });
    });

    it('deve lançar NotFoundException se o comentário não existir', async () => {
      const dto: CreateVoteDto = { commentId: 'not-found' };
      const userId = 'user-1';

      mockPrisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, userId)).rejects.toThrow(NotFoundException);
    });

    it('deve lançar ConflictException se o voto já existir', async () => {
      const dto: CreateVoteDto = { commentId: 'comment-1' };
      const userId = 'user-1';

      mockPrisma.comment.findUnique.mockResolvedValue({ id: dto.commentId });
      mockPrisma.vote.findUnique.mockResolvedValue({ id: 'vote-1' });

      await expect(service.create(dto, userId)).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('deve remover um voto com sucesso', async () => {
      const commentId = 'comment-1';
      const userId = 'user-1';

      mockPrisma.vote.findUnique.mockResolvedValue({ id: 'vote-1', commentId, userId });
      mockPrisma.vote.delete.mockResolvedValue({ id: 'vote-1', commentId, userId });

      const result = await service.remove(commentId, userId);

      expect(mockPrisma.vote.findUnique).toHaveBeenCalledWith({ where: { userId_commentId: { userId, commentId } } });
      expect(mockPrisma.vote.delete).toHaveBeenCalledWith({ where: { id: 'vote-1' } });
      expect(result).toEqual({ id: 'vote-1', commentId, userId });
    });

    it('deve lançar NotFoundException se o voto não existir', async () => {
      mockPrisma.vote.findUnique.mockResolvedValue(null);
      await expect(service.remove('comment-1', 'user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('countVotesByChallenge', () => {
    it('deve retornar a contagem de votos', async () => {
      mockPrisma.vote.count.mockResolvedValue(5);
      const result = await service.countVotesByChallenge('comment-1');

      expect(mockPrisma.vote.count).toHaveBeenCalledWith({ where: { commentId: 'comment-1' } });
      expect(result).toBe(5);
    });
  });

  describe('hasUserVoted', () => {
    it('deve retornar true se o usuário votou', async () => {
      mockPrisma.vote.findUnique.mockResolvedValue({ id: 'vote-1' });
      const result = await service.hasUserVoted('user-1', 'comment-1');
      expect(result).toBe(true);
    });

    it('deve retornar false se o usuário não votou', async () => {
      mockPrisma.vote.findUnique.mockResolvedValue(null);
      const result = await service.hasUserVoted('user-1', 'comment-1');
      expect(result).toBe(false);
    });
  });
});
