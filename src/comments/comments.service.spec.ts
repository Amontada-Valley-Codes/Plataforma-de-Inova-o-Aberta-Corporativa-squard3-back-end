import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('CommentsService', () => {
  let service: CommentsService;
  let prisma: {
    challenge: {
      findUnique: jest.Mock;
    };
    comment: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  const mockUserId = 'user-123';
  const mockChallengeId = 'challenge-123';
  const mockCommentId = 'comment-123';

  beforeEach(async () => {
    prisma = {
      challenge: {
        findUnique: jest.fn(),
      },
      comment: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  describe('create', () => {
    it('should create a comment when challenge exists', async () => {
      const dto = { content: 'comment content', challengeId: mockChallengeId };
      prisma.challenge.findUnique.mockResolvedValue({ id: mockChallengeId });
      prisma.comment.create.mockResolvedValue({ id: mockCommentId, ...dto, userId: mockUserId });

      const result = await service.create(dto, mockUserId);

      expect(prisma.challenge.findUnique).toHaveBeenCalledWith({ where: { id: dto.challengeId } });
      expect(prisma.comment.create).toHaveBeenCalledWith({
        data: {
          content: dto.content,
          userId: mockUserId,
          challengeId: dto.challengeId,
        },
      });
      expect(result).toEqual({ id: mockCommentId, ...dto, userId: mockUserId });
    });

    it('should throw NotFoundException if challenge does not exist', async () => {
      const dto = { content: 'comment content', challengeId: mockChallengeId };
      prisma.challenge.findUnique.mockResolvedValue(null);

      await expect(service.create(dto, mockUserId)).rejects.toThrow(NotFoundException);
      expect(prisma.comment.create).not.toHaveBeenCalled();
    });
  });

  describe('findAllByChallenge', () => {
    it('should return comments list', async () => {
      const comments = [
        {
          id: mockCommentId,
          content: 'comment 1',
          challengeId: mockChallengeId,
          user: { id: 'user-1', name: 'User One' },
          createdAt: new Date(),
        },
      ];
      prisma.comment.findMany.mockResolvedValue(comments);

      const result = await service.findAllByChallenge(mockChallengeId);

      expect(prisma.comment.findMany).toHaveBeenCalledWith({
        where: { challengeId: mockChallengeId },
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      expect(result).toEqual(comments);
    });
  });

  describe('findOne', () => {
    it('should return comment if found', async () => {
      const comment = { id: mockCommentId, content: 'content' };
      prisma.comment.findUnique.mockResolvedValue(comment);

      const result = await service.findOne(mockCommentId);

      expect(prisma.comment.findUnique).toHaveBeenCalledWith({ where: { id: mockCommentId } });
      expect(result).toEqual(comment);
    });

    it('should throw NotFoundException if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.findOne(mockCommentId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const dto = { content: 'updated content' };
    it('should update and return comment if user is owner', async () => {
      const comment = { id: mockCommentId, userId: mockUserId };
      prisma.comment.findUnique.mockResolvedValue(comment);
      prisma.comment.update.mockResolvedValue({ ...comment, ...dto });

      const result = await service.update(mockCommentId, dto, mockUserId);

      expect(prisma.comment.findUnique).toHaveBeenCalledWith({ where: { id: mockCommentId } });
      expect(prisma.comment.update).toHaveBeenCalledWith({ where: { id: mockCommentId }, data: dto });
      expect(result).toEqual({ ...comment, ...dto });
    });

    it('should throw NotFoundException if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.update(mockCommentId, dto, mockUserId)).rejects.toThrow(NotFoundException);
      expect(prisma.comment.update).not.toHaveBeenCalled();
    });

    it('should throw error if user is not owner', async () => {
      const comment = { id: mockCommentId, userId: 'other-user' };
      prisma.comment.findUnique.mockResolvedValue(comment);

      await expect(service.update(mockCommentId, dto, mockUserId)).rejects.toThrow('Você não tem permissão para atualizar esse comentário');
      expect(prisma.comment.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete and return comment if user is owner', async () => {
      const comment = { id: mockCommentId, userId: mockUserId };
      prisma.comment.findUnique.mockResolvedValue(comment);
      prisma.comment.delete.mockResolvedValue(comment);

      const result = await service.remove(mockCommentId, mockUserId);

      expect(prisma.comment.findUnique).toHaveBeenCalledWith({ where: { id: mockCommentId } });
      expect(prisma.comment.delete).toHaveBeenCalledWith({ where: { id: mockCommentId } });
      expect(result).toEqual(comment);
    });

    it('should throw NotFoundException if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.remove(mockCommentId, mockUserId)).rejects.toThrow(NotFoundException);
      expect(prisma.comment.delete).not.toHaveBeenCalled();
    });

    it('should throw error if user is not owner', async () => {
      const comment = { id: mockCommentId, userId: 'other-user' };
      prisma.comment.findUnique.mockResolvedValue(comment);

      await expect(service.remove(mockCommentId, mockUserId)).rejects.toThrow('Você não tem permissão para remover esse comentário');
      expect(prisma.comment.delete).not.toHaveBeenCalled();
    });
  });
});
