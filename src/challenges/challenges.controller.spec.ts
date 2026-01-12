import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { NotFoundException, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { UpdateStatusDto } from './dto/pagined-challenge.dto';
import { FunnelStage, PublishOption, challengeSector } from '@prisma/client';

describe('ChallengesController', () => {
  let controller: ChallengesController;
  let service: ChallengesService;

  const mockUser = {
    userId: 'user-123',
    corporationId: 'corp-123',
  };

  const mockChallengeId = 'challenge-123';

  const mockChallenge = {
    id: mockChallengeId,
    name: 'Challenge Name',
    description: 'description',
    startDate: '2025-01-01T00:00:00.000Z',
    endDate: '2025-12-31T00:00:00.000Z',
    sector: challengeSector.TECHNOLOGY,
    publishOption: PublishOption.PUBLIC,
    status: FunnelStage.PRE_SCREENING,
    corporationId: mockUser.corporationId,
    userId: mockUser.userId,
  };

  const mockService = {
    create: jest.fn(),
    findAllByEnterprise: jest.fn(),
    findByFunnel: jest.fn(),
    findChallengesPaginated: jest.fn(),
    findChallengesPaginatedByEnterprise: jest.fn(),
    getBoard: jest.fn(),
    getPaginatedColumn: jest.fn(),
    updateStatus: jest.fn(),
    findAllPublics: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChallengesController],
      providers: [
        { provide: ChallengesService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<ChallengesController>(ChallengesController);
    service = module.get<ChallengesService>(ChallengesService);
  });

  afterEach(() => jest.clearAllMocks());

  // CREATE
  it('deve criar challenge', async () => {
    const dto: CreateChallengeDto = {
      name: 'Novo',
      description: 'desc',
      startDate: '2025-01-01',
      endDate: '2025-02-01',
      sector: challengeSector.TECHNOLOGY,
      publishOption: PublishOption.PUBLIC
    };

    mockService.create.mockReturnValue(mockChallenge);
    const result = await controller.create(dto, mockUser);

    expect(mockService.create).toHaveBeenCalled();
    expect(result.id).toBe(mockChallenge.id);
  });

  // FIND ALL ENTERPRISE
  it('deve listar challenges da corporação', async () => {
    mockService.findAllByEnterprise.mockReturnValue([mockChallenge]);
    const result = await controller.findAllByEnterprise(mockUser);

    expect(result[0].id).toBe(mockChallenge.id);
  });

  // FUNNEL /KANBAN
  it('deve retornar kanban', async () => {
    mockService.findByFunnel.mockResolvedValue({
      PRE_SCREENING: [mockChallenge],
    });

    const result = await controller.findByFunnel(mockUser);
    expect(result.PRE_SCREENING[0].id).toBe(mockChallenge.id);
  });

  // PAGINATED
  it('deve retornar challenges paginados', async () => {
    mockService.findChallengesPaginated.mockResolvedValue([mockChallenge]);
    const result = await controller.findAllPagined(1, 10);

    expect(result.length).toBe(1);
  });

  it('deve erro se page ou limit < 1', async () => {
    expect(controller.findAllPagined(0, 10))
      .rejects
      .toThrow(HttpException);
  });

  // PAGINATED BY CORP
  it('deve retornar challenges paginados por corporação', async () => {
    mockService.findChallengesPaginatedByEnterprise.mockResolvedValue([mockChallenge]);
    const result = await controller.findAllPaginedByCorporation(1, 10, mockUser);

    expect(result[0].id).toBe(mockChallenge.id);
  });

  // GET BOARD
  it('deve retornar board', async () => {
    mockService.getBoard.mockReturnValue('board');
    const result = await controller.getBoard({ limit: 10 }, mockUser);
    expect(result).toBe('board');
  });

  // GET BY STATUS
  it('deve listar por status', async () => {
    mockService.getPaginatedColumn.mockReturnValue([mockChallenge]);
    const result = await controller.getChallengesByStatus(mockUser, FunnelStage.IDEATION, { limit: 10 });

    expect(result[0].id).toBe(mockChallenge.id);
  });

  it('deve erro se status inválido', () => {
    expect(() => controller.getChallengesByStatus(mockUser, 'XXXX' as any, { limit: 10 }))
      .toThrow(BadRequestException);
  });

  // UPDATE STATUS
  it('deve atualizar status', () => {
    const dto: UpdateStatusDto = { status: FunnelStage.EXPERIMENTATION };
    mockService.updateStatus.mockReturnValue({ ...mockChallenge, status: dto.status });

    const result = controller.updateChallengeStatus(mockUser, mockChallengeId, dto);
    expect(result.status).toBe(dto.status);
  });

  it('erro ao atualizar status', () => {
    mockService.updateStatus.mockImplementation(() => { throw new Error() });
    expect(() => controller.updateChallengeStatus(mockUser, mockChallengeId, { status: FunnelStage.EXPERIMENTATION }))
      .toThrow(NotFoundException);
  });

  // PUBLIC CHALLENGES
  it('deve listar challenges públicos', async () => {
    mockService.findAllPublics.mockResolvedValue([mockChallenge]);

    const result = await controller.findAllPublics();
    expect(result[0].id).toBe(mockChallenge.id);
  });

  // FIND ONE
  it('deve retornar 1 challenge', async () => {
    mockService.findOne.mockResolvedValue(mockChallenge);
    const result = await controller.findOne(mockChallengeId, mockUser);

    expect(result.id).toBe(mockChallenge.id);
  });

  // FIND ONE WITH DETAILS
  it('deve retornar challenge detalhado', async () => {
    mockService.findOne.mockResolvedValue(mockChallenge);
    const result = await controller.findOneWithDetails(mockChallengeId, mockUser);

    expect(result.id).toBe(mockChallenge.id);
  });

  // UPDATE
  it('deve atualizar challenge', () => {
    const dto: UpdateChallengeDto = { name: 'Novo Nome' };
    mockService.update.mockReturnValue({ ...mockChallenge, ...dto });

    const result = controller.update(mockChallengeId, dto);
    expect(result.name).toBe('Novo Nome');
  });

  // DELETE
  it('deve remover challenge', () => {
    mockService.remove.mockReturnValue(mockChallenge);
    const result = controller.remove(mockChallengeId);

    expect(result.id).toBe(mockChallenge.id);
  });

  it('deve lançar erro se page ou limit < 1 ao listar por corporação', async () => {
    await expect(
      controller.findAllPaginedByCorporation(0, 10, mockUser)
    ).rejects.toThrow(HttpException);

    await expect(
      controller.findAllPaginedByCorporation(1, 0, mockUser)
    ).rejects.toThrow(HttpException);
  });

});
