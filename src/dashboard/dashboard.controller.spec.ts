import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DesafiosService } from '../desafios/desafios.service';
import { EmpresasService } from '../empresas/empresas.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  const mockDesafiosService = {
    getEstatisticasDesafios: jest.fn(),
  };

  const mockEmpresasService = {
    pegarEmpresa: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: DesafiosService, useValue: mockDesafiosService },
        { provide: EmpresasService, useValue: mockEmpresasService },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar os dados do dashboard corretamente', async () => {
    const userMock = { corporacaoId: 1 };

    mockDesafiosService.getEstatisticasDesafios.mockResolvedValue({
      totalDesafios: 5,
      concluidos: 2,
    });
    mockEmpresasService.pegarEmpresa.mockResolvedValue({
      nome: 'Empresa Exemplo',
      id: 1,
    });

    const result = await controller.getDashboardMetrics(userMock);

    expect(mockDesafiosService.getEstatisticasDesafios).toHaveBeenCalledWith(userMock.corporacaoId);
    expect(mockEmpresasService.pegarEmpresa).toHaveBeenCalledWith(userMock.corporacaoId);

    expect(result).toEqual({
      desafios: { totalDesafios: 5, concluidos: 2 },
      empresa: { nome: 'Empresa Exemplo', id: 1 },
    });
  });

  it('deve lançar erro se desafiosService falhar', async () => {
    const userMock = { corporacaoId: 1 };
    mockDesafiosService.getEstatisticasDesafios.mockRejectedValue(new Error('Erro no desafios'));
    mockEmpresasService.pegarEmpresa.mockResolvedValue({ nome: 'Empresa Exemplo', id: 1 });

    await expect(controller.getDashboardMetrics(userMock)).rejects.toThrow('Erro no desafios');
  });

  it('deve lançar erro se empresasService falhar', async () => {
    const userMock = { corporacaoId: 1 };
    mockDesafiosService.getEstatisticasDesafios.mockResolvedValue({ totalDesafios: 5, concluidos: 2 });
    mockEmpresasService.pegarEmpresa.mockRejectedValue(new Error('Erro na empresa'));

    await expect(controller.getDashboardMetrics(userMock)).rejects.toThrow('Erro na empresa');
  });

  it('deve retornar objetos vazios se serviços retornarem valores vazios', async () => {
    const userMock = { corporacaoId: 1 };
    mockDesafiosService.getEstatisticasDesafios.mockResolvedValue({});
    mockEmpresasService.pegarEmpresa.mockResolvedValue({});

    const result = await controller.getDashboardMetrics(userMock);

    expect(result).toEqual({
      desafios: {},
      empresa: {},
    });
  });
});
