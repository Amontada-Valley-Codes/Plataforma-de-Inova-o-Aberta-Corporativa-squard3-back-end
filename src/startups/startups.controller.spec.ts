import { Test, TestingModule } from '@nestjs/testing';
import { StartupsController } from './startups.controller';
import { StartupsService } from './startups.service';
import { MaturityStage, StartupStatus } from '@prisma/client';
import { UpdateStartupStatusDto } from './dto/update-startup-status.dto';
import { CreateStartupDto } from './dto/create-startup.dto';

describe('StartupsController', () => {
  let controller: StartupsController;
  let service: StartupsService;

  const mockStartupsService = {
    findAll: jest.fn(),
    findByName: jest.fn(),
    create: jest.fn(),
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StartupsController],
      providers: [
        {
          provide: StartupsService,
          useValue: mockStartupsService,
        },
      ],
    }).compile();

    controller = module.get<StartupsController>(StartupsController);
    service = module.get<StartupsService>(StartupsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should call startupsService.findAll with correct filters and return startups', async () => {
      const filters = {
        technologies: 'Node',
        sector: 'Tech',
        problemsSolved: 'Automation',
        MaturityStage: MaturityStage.IDEATION,
        startupStatus: StartupStatus.APPROVED,
      };
      const expectedResult = [{ id: 'uuid1', name: 'Startup 1' }];

      mockStartupsService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(
        filters.technologies,
        filters.sector,
        filters.problemsSolved,
        filters.MaturityStage,
        filters.startupStatus,
      );

      expect(service.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findName', () => {
    it('should call startupsService.findByName with the provided name and return startups', async () => {
      const name = 'TestStartup';
      const expectedResult = [{ id: 'uuid2', name: 'TestStartup' }];

      mockStartupsService.findByName.mockResolvedValue(expectedResult);

      const result = await controller.findName(name);

      expect(service.findByName).toHaveBeenCalledWith(name);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('createStartup', () => {
    it('should call startupsService.create with CreateStartupDto and return created startup', async () => {
      const createDto: CreateStartupDto = {
        name: 'New Startup',
        cnpj: '12345678901234',
        contactEmail: 'contact@newstartup.com',
        areaOfExpertise: 'Educação',
        problemsSolved: 'Facilitar acesso a conteúdo educacional',
        technologies: 'React, Node.js',
        maturityStage: MaturityStage.IDEATION,

        location: 'São Paulo, Brasil',
        founders: ['João Silva', 'Maria Souza'],
        pitch: 'Uma plataforma inovadora para educação online.',
        links: [
          'https://newstartup.com',
          'https://linkedin.com/company/newstartup',
        ],
      };

      const expectedResult = { id: 'uuid3', ...createDto, startupStatus: StartupStatus.PENDING };

      mockStartupsService.create.mockResolvedValue(expectedResult);

      const result = await controller.createStartup(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('updateStatus', () => {
    it('should call startupsService.updateStatus with id, status and undefined reason and return updated result', async () => {
      const startupId = 'uuid4';
      const updateDto: UpdateStartupStatusDto = {
        status: StartupStatus.APPROVED,
      };
      const expectedResult = { id: startupId, status: StartupStatus.APPROVED };

      mockStartupsService.updateStatus.mockResolvedValue(expectedResult);

      const result = await controller.updateStatus(startupId, updateDto);

      expect(service.updateStatus).toHaveBeenCalledWith(
        startupId,
        updateDto.status,
        undefined,
      );
      expect(result).toEqual(expectedResult);
    });

    it('should call startupsService.updateStatus with reason when status is REJECTED', async () => {
      const startupId = 'uuid5';
      const updateDto: UpdateStartupStatusDto = {
        status: StartupStatus.REJECTED,
        reason: 'Motivo da rejeição',
      };
      const expectedResult = {
        id: startupId,
        status: StartupStatus.REJECTED,
        reason: 'Motivo da rejeição',
      };

      mockStartupsService.updateStatus.mockResolvedValue(expectedResult);

      const result = await controller.updateStatus(startupId, updateDto);

      expect(service.updateStatus).toHaveBeenCalledWith(
        startupId,
        updateDto.status,
        updateDto.reason,
      );
      expect(result).toEqual(expectedResult);
    });
  });
});
