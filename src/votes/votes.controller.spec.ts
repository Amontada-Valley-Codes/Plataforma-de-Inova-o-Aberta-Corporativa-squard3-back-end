import { Test, TestingModule } from '@nestjs/testing';
import { VotesController } from './votes.controller';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';

describe('VotesController', () => {
  let controller: VotesController;
  let service: VotesService;

  const mockVotesService = {
    create: jest.fn(),
    remove: jest.fn(),
    countVotesByChallenge: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VotesController],
      providers: [
        {
          provide: VotesService,
          useValue: mockVotesService,
        },
      ],
    }).compile();

    controller = module.get<VotesController>(VotesController);
    service = module.get<VotesService>(VotesService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um voto e retornar o resultado', async () => {
      // Ajuste: apenas challengeId (sem 'vote')
      const dto: CreateVoteDto = { challengeId: '123' };
      const user = { sub: 'user-1' };
      const expectedResult = { id: 'vote-1', challengeId: dto.challengeId, userId: user.sub };

      mockVotesService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(dto, user);

      expect(service.create).toHaveBeenCalledWith(dto, user.sub);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('deve remover o voto do usuário para o desafio', async () => {
      const challengeId = 'challenge-123';
      const user = { sub: 'user-1' };

      mockVotesService.remove.mockResolvedValue({ deleted: true });

      const result = await controller.remove(challengeId, user);

      expect(service.remove).toHaveBeenCalledWith(challengeId, user.sub);
      expect(result).toEqual({ deleted: true });
    });
  });

  describe('count', () => {
    it('deve retornar a contagem de votos para um desafio', async () => {
      const challengeId = 'challenge-123';
      const totalVotes = 42;

      mockVotesService.countVotesByChallenge.mockResolvedValue(totalVotes);

      const result = await controller.count(challengeId);

      expect(service.countVotesByChallenge).toHaveBeenCalledWith(challengeId);
      expect(result).toEqual({ challengeId, total: totalVotes });
    });
  });
});
