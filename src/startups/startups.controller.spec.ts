import { Test, TestingModule } from '@nestjs/testing';
import { StartupsController } from './startups.controller';
import { StartupsService } from './startups.service';
import { MaturityStage } from '@prisma/client';

const mockStartupsService = {
  findAll: jest.fn(),
  findByName: jest.fn(),
};

describe('StartupsController', () => {
  let controller: StartupsController;
  let service: StartupsService;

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

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('deve chamar service.findAll com filtros corretos', async () => {
      const result = [{ id: 1, name: 'Startup X' }];
      (service.findAll as jest.Mock).mockResolvedValue(result);

      const response = await controller.findAll(
        'IA',
        'Finanças',
        'Automação',
        MaturityStage.IDEATION,
      );

      expect(service.findAll).toHaveBeenCalledWith({
        technologies: 'IA',
        sector: 'Finanças',
        problemsSolved: 'Automação',
        MaturityStage: MaturityStage.IDEATION,
      });
      expect(response).toEqual(result);
    });
  });

  describe('findName', () => {
    it('deve chamar service.findByName com o name correto', async () => {
      const result = { id: 2, name: 'Startup Y' };
      (service.findByName as jest.Mock).mockResolvedValue(result);

      const response = await controller.findName('Startup Y');

      expect(service.findByName).toHaveBeenCalledWith('Startup Y');
      expect(response).toEqual(result);
    });
  });
});
