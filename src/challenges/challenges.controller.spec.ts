import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { FunnelStage, PublishOption } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { UpdateStatusDto, PaginatedQueryDto } from './dto/pagined-challenge.dto';

describe('ChallengesController', () => {
  let controller: ChallengesController;
  let service: {
    create: jest.Mock;
    findAllByEnterprise: jest.Mock;
    findByFunnel: jest.Mock;
    getBoard: jest.Mock;
    getPaginatedColumn: jest.Mock;
    updateStatus: jest.Mock;
    findAllPublics: jest.Mock;
    findOne: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
  };

  // Mock do usuário com corporationId
  const mockUser = { corporationId: 'corp-123' };
  const mockChallengeId = 'challenge-123';
  const mockStatus = FunnelStage.GENERATION;

  beforeEach(async () => {
    service = {
      create: jest.fn(),
      findAllByEnterprise: jest.fn(),
      findByFunnel: jest.fn(),
      getBoard: jest.fn(),
      getPaginatedColumn: jest.fn(),
      updateStatus: jest.fn(),
      findAllPublics: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChallengesController],
      providers: [{ provide: ChallengesService, useValue: service }],
    }).compile();

    controller = module.get<ChallengesController>(ChallengesController);
  });

  describe('create', () => {
    it('deve chamar service.create com dto e corporationId', async () => {
      const dto: CreateChallengeDto = {
        name: 'Challenge Name',
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-12-31'),
        theme: 'Innovation',
        publishOption: PublishOption.PUBLIC,
      };

      service.create.mockResolvedValue('created-challenge');

      const result = await controller.create(dto, mockUser);

      expect(service.create).toHaveBeenCalledWith(dto, mockUser.corporationId);
      expect(result).toBe('created-challenge');
    });
  });

  describe('findAllByEnterprise', () => {
    it('deve chamar service.findAllByEnterprise com corporationId', async () => {
      service.findAllByEnterprise.mockResolvedValue(['challenge1', 'challenge2']);

      const result = await controller.findAllByEnterprise(mockUser);

      expect(service.findAllByEnterprise).toHaveBeenCalledWith(mockUser.corporationId);
      expect(result).toEqual(['challenge1', 'challenge2']);
    });
  });

  describe('findByFunnel', () => {
    it('deve chamar service.findByFunnel com corporationId', async () => {
      service.findByFunnel.mockResolvedValue('funnel-data');

      const result = await controller.findByFunnel(mockUser);

      expect(service.findByFunnel).toHaveBeenCalledWith(mockUser.corporationId);
      expect(result).toBe('funnel-data');
    });
  });

  describe('getBoard', () => {
    it('deve chamar service.getBoard com corporationId e limit', async () => {
      const query: PaginatedQueryDto = { limit: 10 };
      service.getBoard.mockResolvedValue('board-data');

      const result = await controller.getBoard(query, mockUser);

      expect(service.getBoard).toHaveBeenCalledWith(mockUser.corporationId, query.limit);
      expect(result).toBe('board-data');
    });
  });

  describe('getChallengesByStatus', () => {
    it('deve lançar BadRequestException se o status for inválido', () => {
      const status = 'INVALIDO' as any;
      const query: PaginatedQueryDto = { limit: 5, offset: 0 };

      expect(() => controller.getChallengesByStatus(mockUser, status, query))
        .toThrow(BadRequestException);
    });

    it('deve chamar service.getPaginatedColumn com os parâmetros corretos', async () => {
      const query: PaginatedQueryDto = { limit: 5, offset: 0 };
      service.getPaginatedColumn.mockResolvedValue('dados-paginados');

      const result = await controller.getChallengesByStatus(mockUser, mockStatus, query);

      expect(service.getPaginatedColumn).toHaveBeenCalledWith(
        mockUser.corporationId,
        mockStatus,
        query.limit,
        query.offset,
      );
      expect(result).toBe('dados-paginados');
    });
  });

  describe('updateChallengeStatus', () => {
    it('deve chamar service.updateStatus e retornar o resultado', async () => {
      const dto: UpdateStatusDto = { status: FunnelStage.PRE_SCREENING };
      service.updateStatus.mockResolvedValue('challenge-atualizado');

      const result = await controller.updateChallengeStatus(mockUser, mockChallengeId, dto);

      expect(service.updateStatus).toHaveBeenCalledWith(
        mockUser.corporationId,
        mockChallengeId,
        dto.status
      );
      expect(result).toBe('challenge-atualizado');
    });

    it('deve lançar NotFoundException se service.updateStatus lançar erro', async () => {
      const dto: UpdateStatusDto = { status: FunnelStage.PRE_SCREENING };
      service.updateStatus.mockImplementation(() => {
        throw new Error('Challenge not found');
      });

      try {
        await controller.updateChallengeStatus(mockUser, mockChallengeId, dto);
        fail('Deveria ter lançado NotFoundException');
      } catch (err) {
        expect(err).toBeInstanceOf(NotFoundException);
        expect(err.message).toBe('Challenge not found');
      }

    });
  });

  describe('findAllPublics', () => {
    it('deve chamar service.findAllPublics e retornar o resultado', async () => {
      service.findAllPublics.mockResolvedValue(['public1', 'public2']);

      const result = await controller.findAllPublics();

      expect(service.findAllPublics).toHaveBeenCalled();
      expect(result).toEqual(['public1', 'public2']);
    });
  });

  describe('findOne', () => {
    it('deve chamar service.findOne com id, false e corporationId', async () => {
      service.findOne.mockResolvedValue('challenge-detalhes');

      const result = await controller.findOne(mockChallengeId, mockUser);

      expect(service.findOne).toHaveBeenCalledWith(mockChallengeId, false, mockUser.corporationId);
      expect(result).toBe('challenge-detalhes');
    });
  });

  describe('findOneWithDetails', () => {
    it('deve chamar service.findOne com id, true e corporationId', async () => {
      service.findOne.mockResolvedValue('challenge-detalhes-completos');

      const result = await controller.findOneWithDetails(mockChallengeId, mockUser);

      expect(service.findOne).toHaveBeenCalledWith(mockChallengeId, true, mockUser.corporationId);
      expect(result).toBe('challenge-detalhes-completos');
    });
  });

  describe('update', () => {
    it('deve chamar service.update com id e dto', async () => {
      const dto: UpdateChallengeDto = { name: 'Novo nome' };
      service.update.mockResolvedValue('challenge-atualizado');

      const result = await controller.update(mockChallengeId, dto);

      expect(service.update).toHaveBeenCalledWith(mockChallengeId, dto);
      expect(result).toBe('challenge-atualizado');
    });
  });

  describe('remove', () => {
    it('deve chamar service.remove com id', async () => {
      service.remove.mockResolvedValue('challenge-removido');

      const result = await controller.remove(mockChallengeId);

      expect(service.remove).toHaveBeenCalledWith(mockChallengeId);
      expect(result).toBe('challenge-removido');
    });
  });
});
