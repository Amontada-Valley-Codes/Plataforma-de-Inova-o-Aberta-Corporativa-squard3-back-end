import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { ChallengesService } from '../challenges/challenges.service';
import { EnterpriseService } from '../enterprise/enterprise.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  const mockChallengesService = {
    getEstatisticasChallenges: jest.fn(),
  };

  const mockEnterpriseService = {
    pegarEmpresa: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: ChallengesService, useValue: mockChallengesService },
        { provide: EnterpriseService, useValue: mockEnterpriseService },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar os dados do dashboard corretamente', async () => {
    const userMock = { corporationId: 1 };

    mockChallengesService.getEstatisticasChallenges.mockResolvedValue({
      totalChallenges: 5,
      concluidos: 2,
    });
    mockEnterpriseService.pegarEmpresa.mockResolvedValue({
      name: 'Empresa Exemplo',
      id: 1,
    });

    const result = await controller.getDashboardMetrics(userMock);

    expect(mockChallengesService.getEstatisticasChallenges).toHaveBeenCalledWith(userMock.corporationId);
    expect(mockEnterpriseService.pegarEmpresa).toHaveBeenCalledWith(userMock.corporationId);

    expect(result).toEqual({
      challenges: { totalChallenges: 5, concluidos: 2 },
      empresa: { name: 'Empresa Exemplo', id: 1 },
    });
  });

  it('deve lançar erro se challengesService falhar', async () => {
    const userMock = { corporationId: 1 };
    mockChallengesService.getEstatisticasChallenges.mockRejectedValue(new Error('Erro no challenges'));
    mockEnterpriseService.pegarEmpresa.mockResolvedValue({ name: 'Empresa Exemplo', id: 1 });

    await expect(controller.getDashboardMetrics(userMock)).rejects.toThrow('Erro no challenges');
  });

  it('deve lançar erro se enterpriseService falhar', async () => {
    const userMock = { corporationId: 1 };
    mockChallengesService.getEstatisticasChallenges.mockResolvedValue({ totalChallenges: 5, concluidos: 2 });
    mockEnterpriseService.pegarEmpresa.mockRejectedValue(new Error('Erro na empresa'));

    await expect(controller.getDashboardMetrics(userMock)).rejects.toThrow('Erro na empresa');
  });

  it('deve retornar objetos vazios se serviços retornarem valores vazios', async () => {
    const userMock = { corporationId: 1 };
    mockChallengesService.getEstatisticasChallenges.mockResolvedValue({});
    mockEnterpriseService.pegarEmpresa.mockResolvedValue({});

    const result = await controller.getDashboardMetrics(userMock);

    expect(result).toEqual({
      challenges: {},
      empresa: {},
    });
  });
});
