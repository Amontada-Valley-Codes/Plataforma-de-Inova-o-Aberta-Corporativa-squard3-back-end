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
    it('should call service.create with correct params and return result', async () => {
      const dto: CreateCommentDto = { content: 'comment content', challengeId: 'challenge-1' };
      const req = { user: { id: mockUserId } };
      const expectedResult = { id: 'comment-1', ...dto, userId: mockUserId };

      service.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto, req);

      expect(service.create).toHaveBeenCalledWith(dto, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAllBy', () => {
    it('should call service.findAllByChallenge with correct params and return result', async () => {
      const challengeId = 'challenge-1';
      const expectedResult = [{ id: 'comment-1', content: 'content' }];

      service.findAllByChallenge.mockResolvedValue(expectedResult);

      const result = await controller.findAllBy(challengeId);

      expect(service.findAllByChallenge).toHaveBeenCalledWith(challengeId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should call service.findOne with correct params and return result', async () => {
      const commentId = 'comment-1';
      const expectedResult = { id: commentId, content: 'content' };

      service.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne(commentId);

      expect(service.findOne).toHaveBeenCalledWith(commentId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should call service.update with correct params and return result', async () => {
      const commentId = 'comment-1';
      const dto: UpdateCommentDto = { content: 'updated content' };
      const req = { user: { id: mockUserId } };
      const expectedResult = { id: commentId, content: 'updated content' };

      service.update.mockResolvedValue(expectedResult);

      const result = await controller.update(commentId, dto, req);

      expect(service.update).toHaveBeenCalledWith(commentId, dto, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should call service.remove with correct params and return result', async () => {
      const commentId = 'comment-1';
      const req = { user: { id: mockUserId } };
      const expectedResult = { id: commentId, content: 'content' };

      service.remove.mockResolvedValue(expectedResult);

      const result = await controller.remove(commentId, req);

      expect(service.remove).toHaveBeenCalledWith(commentId, mockUserId);
      expect(result).toEqual(expectedResult);
    });
  });
});
