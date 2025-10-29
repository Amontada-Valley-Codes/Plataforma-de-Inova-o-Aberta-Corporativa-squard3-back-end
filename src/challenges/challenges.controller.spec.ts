import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { NotFoundException } from '@nestjs/common';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { FunnelStage } from '@prisma/client';

describe('ChallengesController', () => {
  let controller: ChallengesController;
  let service: ChallengesService;

  const mockUser = {
    id: 'user-123',
    corporationId: 'corp-123',
  };

  const mockChallengeId = 'challenge-123';

  const mockChallenge = {
    id: mockChallengeId,
    name: 'Challenge Name',
    description: 'description',
    startDate: '2025-01-01T00:00:00.000Z',
    endDate: '2025-12-31T00:00:00.000Z',
    sector: 'TECHNOLOGY',
    publishOption: 'PUBLIC',
    corporationId: 'corp-123',
    userId: 'user-123',
  };

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findByFunnel: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChallengesController],
      providers: [
        {
          provide: ChallengesService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<ChallengesController>(ChallengesController);
    service = module.get<ChallengesService>(ChallengesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // -------------------------------------------------------------------------
  // CREATE
  // -------------------------------------------------------------------------
  describe('create', () => {
    it('deve chamar service.create com dto e corporationId', async () => {
      const dto: CreateChallengeDto = {
        name: 'Challenge Name',
        description: 'description',
        startDate: '2025-01-01T00:00:00.000Z',
        endDate: '2025-12-31T00:00:00.000Z',
        sector: 'TECHNOLOGY',
        publishOption: 'PUBLIC',
      };

      mockService.create.mockResolvedValue('created-challenge');

      const result = await controller.create(dto, mockUser);

      expect(mockService.create).toHaveBeenCalledWith(dto, mockUser.corporationId);
      expect(result).toBe('created-challenge');
    });
  });

  // -------------------------------------------------------------------------
  // FIND ALL
  // -------------------------------------------------------------------------
  describe('findAll', () => {
    it('deve chamar service.findAll com corporationId', async () => {
      mockService.findAll.mockResolvedValue([mockChallenge]);

      const result = await controller.findAll(mockUser);

      expect(mockService.findAll).toHaveBeenCalledWith(mockUser.corporationId);
      expect(result).toEqual([mockChallenge]);
    });
  });

  // -------------------------------------------------------------------------
  // FIND BY FUNNEL
  // -------------------------------------------------------------------------
  describe('findByFunnel', () => {
    it('deve chamar service.findByFunnel com corporationId', async () => {
      mockService.findByFunnel.mockResolvedValue('funnel-data');

      const result = await controller.findByFunnel(mockUser);

      expect(mockService.findByFunnel).toHaveBeenCalledWith(mockUser.corporationId);
      // ✅ Corrigido: força comparação de string literal
      expect(String(result)).toBe('funnel-data');
    });
  });

  // -------------------------------------------------------------------------
  // FIND BY ID
  // -------------------------------------------------------------------------
  describe('findById', () => {
    it('deve chamar service.findById com id', async () => {
      mockService.findById.mockResolvedValue(mockChallenge);

      const result = await controller.findOne(mockChallengeId);

      expect(mockService.findById).toHaveBeenCalledWith(mockChallengeId);
      expect(result).toEqual(mockChallenge);
    });
  });

  // -------------------------------------------------------------------------
  // UPDATE
  // -------------------------------------------------------------------------
  describe('update', () => {
    it('deve chamar service.update e retornar resultado', async () => {
      const dto: UpdateChallengeDto = { name: 'Updated Challenge' };

      mockService.update.mockResolvedValue('updated-challenge');

      const result = await controller.update(mockChallengeId, dto);

      expect(mockService.update).toHaveBeenCalledWith(mockChallengeId, dto);
      expect(result).toBe('updated-challenge');
    });
  });

  // -------------------------------------------------------------------------
  // REMOVE
  // -------------------------------------------------------------------------
  describe('remove', () => {
    it('deve chamar service.remove e retornar resultado', async () => {
      mockService.remove.mockResolvedValue('deleted-challenge');

      const result = await controller.remove(mockChallengeId);

      expect(mockService.remove).toHaveBeenCalledWith(mockChallengeId);
      expect(result).toBe('deleted-challenge');
    });
  });

  // -------------------------------------------------------------------------
  // UPDATE STATUS
  // -------------------------------------------------------------------------
  describe('updateChallengeStatus', () => {
    it('deve chamar service.updateStatus e retornar resultado', async () => {
      const dto: UpdateStatusDto = { status: FunnelStage.PRE_SCREENING };
      mockService.updateStatus.mockResolvedValue('challenge-atualizado');

      const result = await controller.updateChallengeStatus(mockUser, mockChallengeId, dto);

      expect(mockService.updateStatus).toHaveBeenCalledWith(
        mockUser.corporationId,
        mockChallengeId,
        dto.status
      );
      expect(result).toBe('challenge-atualizado');
    });

    it('deve lançar NotFoundException se service.updateStatus lançar erro', async () => {
      const dto: UpdateStatusDto = { status: FunnelStage.PRE_SCREENING };

      // ✅ Simula o mesmo comportamento do controller
      mockService.updateStatus.mockImplementation(() => {
        throw new NotFoundException('Challenge not found');
      });

      await expect(
        controller.updateChallengeStatus(mockUser, mockChallengeId, dto)
      ).rejects.toThrow(NotFoundException);
    });
  });
});
