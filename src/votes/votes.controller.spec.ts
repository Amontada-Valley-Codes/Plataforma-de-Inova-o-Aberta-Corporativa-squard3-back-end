import { VotesController } from './votes.controller';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';

describe('VotesController', () => {
  let controller: VotesController;
  let mockVotesService: Partial<VotesService>;

  beforeEach(() => {
    mockVotesService = {
      create: jest.fn(),
      remove: jest.fn(),
      countVotesByChallenge: jest.fn(),
      hasUserVoted: jest.fn(),
    };

    controller = new VotesController(mockVotesService as VotesService);
  });

  describe('create', () => {
    it('deve criar um voto e retornar o resultado', async () => {
      const dto: CreateVoteDto = {
        commentId: 'comment-123', // apenas isso é necessário
      };
      const user = { userId: 'user-1' };
      const expectedResult = { success: true };

      (mockVotesService.create as jest.Mock).mockResolvedValue(expectedResult);

      const result = await controller.create(dto, user);

      expect(mockVotesService.create).toHaveBeenCalledWith(dto, user.userId);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('deve remover o voto do usuário para um comentário', async () => {
      const commentId = 'comment-123';
      const user = { userId: 'user-1' };

      (mockVotesService.remove as jest.Mock).mockResolvedValue({ deleted: true });

      const result = await controller.remove(commentId, user);

      expect(mockVotesService.remove).toHaveBeenCalledWith(commentId, user.userId);
      expect(result).toEqual({ deleted: true });
    });
  });

  describe('count', () => {
    it('deve retornar a contagem de votos para um comentário', async () => {
      const commentId = 'comment-123';
      const totalVotes = 42;

      (mockVotesService.countVotesByChallenge as jest.Mock).mockResolvedValue(totalVotes);

      const result = await controller.count(commentId);

      expect(mockVotesService.countVotesByChallenge).toHaveBeenCalledWith(commentId);
      expect(result).toEqual({ commentId, total: totalVotes });
    });
  });

  describe('getVoteStatusSimple', () => {
    it('deve retornar se o usuário votou em um comentário', async () => {
      const commentId = 'comment-123';
      const user = { userId: 'user-1' };

      (mockVotesService.hasUserVoted as jest.Mock).mockResolvedValue(true);

      const result = await controller.getVoteStatusSimple(commentId, user);

      expect(mockVotesService.hasUserVoted).toHaveBeenCalledWith(user.userId, commentId);
      expect(result).toEqual({ hasVoted: true });
    });
  });
});
