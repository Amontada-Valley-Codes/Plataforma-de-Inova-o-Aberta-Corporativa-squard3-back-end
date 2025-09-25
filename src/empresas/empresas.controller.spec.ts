
import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasController } from './empresas.controller';
import { EmpresasService } from './empresas.service';

describe('EmpresasController', () => {
  let controller: EmpresasController;
  let service: EmpresasService;

  const mockService = {
    cadastrarEmpresas: jest.fn(),
    pegarEmpresa: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmpresasController],
      providers: [
        {
          provide: EmpresasService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<EmpresasController>(EmpresasController);
    service = module.get<EmpresasService>(EmpresasService);
    jest.clearAllMocks();
  });

  it('deve ser definido', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /empresas', () => {
    it('deve cadastrar empresa com sucesso', async () => {
      const dto = { nome: 'Teste', cnpj: '12345678000195' };
      const expected = { id: '1', ...dto, createdAt: new Date(), updatedAt: new Date() };
      
      mockService.cadastrarEmpresas.mockResolvedValue(expected);

      const result = await controller.registrarEmpresa(dto);

      expect(service.cadastrarEmpresas).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expected);
    });

    it('deve lidar com erro no cadastro', async () => {
      const dto = { nome: 'Teste', cnpj: '12345678000195' };
      const error = new Error('Erro');
      
      mockService.cadastrarEmpresas.mockRejectedValue(error);

      await expect(controller.registrarEmpresa(dto)).rejects.toThrow(error);
    });
  });

  describe('GET /empresas', () => {
    it('deve retornar empresa do usuário', async () => {
      const user = { corporacaoId: '123', id: 'user1', email: 'test@test.com' };
      const expected = { 
        id: '123', 
        nome: 'Teste', 
        cnpj: '12345678000195', 
        createdAt: new Date(), 
        updatedAt: new Date() 
      };
      
      mockService.pegarEmpresa.mockResolvedValue(expected);

      const result = await controller.listarEmpresa(user);

      expect(service.pegarEmpresa).toHaveBeenCalledWith('123');
      expect(result).toEqual(expected);
    });

    it('deve retornar null quando não encontrar empresa', async () => {
      const user = { corporacaoId: '999', id: 'user1', email: 'test@test.com' };
      
      mockService.pegarEmpresa.mockResolvedValue(null);

      const result = await controller.listarEmpresa(user);

      expect(result).toBeNull();
    });

    it('deve lidar com erro na busca', async () => {
      const user = { corporacaoId: '123', id: 'user1', email: 'test@test.com' };
      const error = new Error('Erro');
      
      mockService.pegarEmpresa.mockRejectedValue(error);

      await expect(controller.listarEmpresa(user)).rejects.toThrow(error);
    });
  });
});


