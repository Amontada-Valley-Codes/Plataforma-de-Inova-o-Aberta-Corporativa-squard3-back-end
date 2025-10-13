import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { FunnelStage, PublishOption } from '@prisma/client';

describe('ChallengesController', () => {
  let controller: ChallengesController;
  let service: jest.Mocked<ChallengesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChallengesController],
      providers: [
        {
          provide: ChallengesService,
          useValue: {
            create: jest.fn(),
            findAllByEnterprise: jest.fn(),
            findAllPublics: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ChallengesController>(ChallengesController);
    service = module.get(ChallengesService);
  });

  it('deve criar um challenge', async () => {
    const dto: CreateChallengeDto = {
      name: 'Teste',
      theme: 'Inovação',
      startDate: new Date(),
      endDate: new Date(),
      publishOption: PublishOption.PUBLIC,
    } as any;

    const user = { corporationId: 'corp123' };
    const mockResult = { 
      id: '1',
      ...dto,
      corporationId: 'corp123',
      status: FunnelStage.EXPERIMENTATION,
    };

    service.create.mockResolvedValue(mockResult);

    const result = await controller.create(dto, user);

    expect(service.create).toHaveBeenCalledWith(dto, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve listar challenges da corporação', async () => {
    const user = { corporationId: 'corp123' };
    const mockResult = [{
      id: '1',
      name: 'Challenge 1',
      startDate: new Date(),
      endDate: new Date(),
      theme: 'Tema X',
      publishOption: PublishOption.PUBLIC,
      status: FunnelStage.EXPERIMENTATION,
      corporationId: 'corp123',
    }];

    service.findAllByEnterprise.mockResolvedValue(mockResult as any);

    const result = await controller.findAllByEnterprise(user);

    expect(service.findAllByEnterprise).toHaveBeenCalledWith('corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve listar challenges públicos', async () => {
    const mockResult = [{
      id: '1',
      name: 'Publico',
      startDate: new Date(),
      endDate: new Date(),
      theme: 'Tema Público',
      publishOption: PublishOption.PUBLIC,
      status: FunnelStage.EXPERIMENTATION,
      corporationId: 'corp123',
      corporation: { legalName: 'Empresa X' },
    }];

    service.findAllPublics.mockResolvedValue(mockResult as any);

    const result = await controller.findAllPublics();

    expect(service.findAllPublics).toHaveBeenCalled();
    expect(result).toEqual(mockResult);
  });

  it('deve buscar um challenge por id', async () => {
    const user = { corporationId: 'corp123' };
    const mockResult = {
      id: '1',
      name: 'Detalhado',
      startDate: new Date(),
      endDate: new Date(),
      theme: 'Tema X',
      publishOption: PublishOption.PUBLIC,
      status: FunnelStage.EXPERIMENTATION,
      corporationId: 'corp123',
    };

    service.findOne.mockResolvedValue(mockResult as any);

    const result = await controller.findOne('1', user);

    expect(service.findOne).toHaveBeenCalledWith('1', false, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve buscar um challenge com detalhes', async () => {
    const user = { corporationId: 'corp123' };
    const mockResult = {
      id: '1',
      name: 'Com Detalhes',
      startDate: new Date(),
      endDate: new Date(),
      theme: 'Tema X',
      publishOption: PublishOption.PUBLIC,
      status: FunnelStage.EXPERIMENTATION,
      corporationId: 'corp123',
      corporation: { legalName: 'Empresa X' },
    };

    service.findOne.mockResolvedValue(mockResult as any);

    const result = await controller.findOneWithDetails('1', user);

    expect(service.findOne).toHaveBeenCalledWith('1', true, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve atualizar um challenge', async () => {
    const dto: UpdateChallengeDto = { name: 'Atualizado' } as any;
    const mockResult = {
      id: '1',
      name: 'Atualizado',
      startDate: new Date(),
      endDate: new Date(),
      theme: 'Tema X',
      publishOption: PublishOption.PUBLIC,
      status: FunnelStage.EXPERIMENTATION,
      corporationId: 'corp123'
    };

    service.update.mockResolvedValue(mockResult as any);

    const result = await controller.update('1', dto);

    expect(service.update).toHaveBeenCalledWith('1', dto);
    expect(result).toEqual(mockResult);
  });

  it('deve remover um challenge', async () => {
    const mockResult = { id: '1' };

    service.remove.mockResolvedValue(mockResult as any);

    const result = await controller.remove('1');

    expect(service.remove).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockResult);
  });
});
