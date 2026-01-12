import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

describe('CommentsController', () => {
  let controller: CommentsController;
  let service: {
    create: jest.Mock;
    findAllByChallenge: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  const mockUser = { userId: 'user-123' }; // ✅ correto para @GetUser()
  const mockUserId = 'user-123';

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAllByChallenge: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [{ provide: CommentsService, useValue: service }],
    }).compile();

    controller = module.get<CommentsController>(CommentsController);
  });

  describe('create', () => {
    it('deve chamar service.create com os parâmetros corretos e retornar o resultado', async () => {
      const dto: CreateCommentDto = { content: 'comment content', challengeId: 'challenge-1' };
      const expectedResult = { id: 'comment-1', ...dto, userId: mockUserId };

      service.create.mockResolvedValue(expectedResult);

      // ✅ passa o mockUser direto, e não req
      const result = await controller.create(dto, mockUser);

      expect(service.create).toHaveBeenCalledWith(dto, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAllBy', () => {
    it('deve chamar service.findAllByChallenge e retornar o resultado', async () => {
      const challengeId = 'challenge-1';
      const expectedResult = [{ id: 'comment-1', content: 'text' }];

      service.findAllByChallenge.mockResolvedValue(expectedResult);

      const result = await controller.findAllBy(challengeId);

      expect(service.findAllByChallenge).toHaveBeenCalledWith(challengeId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('deve chamar service.findOne e retornar o resultado', async () => {
      const commentId = 'comment-1';
      const expectedResult = { id: commentId, content: 'text' };

      service.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(commentId);

      expect(service.findOne).toHaveBeenCalledWith(commentId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('deve chamar service.update e retornar o resultado', async () => {
      const commentId = 'comment-1';
      const dto: UpdateCommentDto = { content: 'updated content' };
      const expectedResult = { id: commentId, content: 'updated content' };

      service.update.mockResolvedValue(expectedResult);

      // ✅ passa mockUser, não req
      const result = await controller.update(commentId, dto, mockUser);

      expect(service.update).toHaveBeenCalledWith(commentId, dto, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('deve chamar service.remove e retornar o resultado', async () => {
      const commentId = 'comment-1';
      const expectedResult = { id: commentId, deleted: true };

      service.remove.mockResolvedValue(expectedResult);

      // ✅ passa mockUser
      const result = await controller.remove(commentId, mockUser);

      expect(service.remove).toHaveBeenCalledWith(commentId, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });
});
