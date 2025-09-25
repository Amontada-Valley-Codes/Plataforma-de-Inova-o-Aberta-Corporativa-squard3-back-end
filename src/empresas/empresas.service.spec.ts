import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasService } from './empresas.service';
import { PrismaService } from '../prisma/prisma.service';

describe('EmpresasService', () => {
  let service: EmpresasService;
  let prisma: PrismaService;

  const mockPrisma = {
    corporacao: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmpresasService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<EmpresasService>(EmpresasService);
    prisma = module.get<PrismaService>(PrismaService);
    
    // Limpar mocks entre testes
    jest.clearAllMocks();
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  describe('cadastrarEmpresas', () => {
    it('deve criar uma empresa com sucesso', async () => {
      const dto = { nome: 'Teste', cnpj: '12345678000195' };
      const expected = { 
        id: '1', 
        ...dto, 
        createdAt: new Date(), 
        updatedAt: new Date() 
      };
      
      mockPrisma.corporacao.create.mockResolvedValue(expected);

      const result = await service.cadastrarEmpresas(dto);

      expect(prisma.corporacao.create).toHaveBeenCalledWith({ 
        data: dto 
      });
      expect(result).toEqual(expected);
    });

    it('deve lançar erro quando criação falhar', async () => {
      const dto = { nome: 'Teste', cnpj: '12345678000195' };
      const error = new Error('Erro no banco de dados');
      
      mockPrisma.corporacao.create.mockRejectedValue(error);

      await expect(service.cadastrarEmpresas(dto)).rejects.toThrow(error);
      expect(prisma.corporacao.create).toHaveBeenCalledWith({ 
        data: dto 
      });
    });
  });

  describe('pegarEmpresa', () => {
    it('deve buscar empresa por id com sucesso', async () => {
      const empresa = { 
        id: '1', 
        nome: 'Teste', 
        cnpj: '12345678000195', 
        createdAt: new Date(), 
        updatedAt: new Date() 
      };
      
      mockPrisma.corporacao.findUnique.mockResolvedValue(empresa);

      const result = await service.pegarEmpresa('1');

      expect(prisma.corporacao.findUnique).toHaveBeenCalledWith({ 
        where: { id: '1' } 
      });
      expect(result).toEqual(empresa);
    });

    it('deve retornar null se não encontrar empresa', async () => {
      mockPrisma.corporacao.findUnique.mockResolvedValue(null);

      const result = await service.pegarEmpresa('1');

      expect(prisma.corporacao.findUnique).toHaveBeenCalledWith({ 
        where: { id: '1' } 
      });
      expect(result).toBeNull();
    });

    it('deve lançar erro quando busca falhar', async () => {
      const error = new Error('Erro no banco de dados');
      
      mockPrisma.corporacao.findUnique.mockRejectedValue(error);

      await expect(service.pegarEmpresa('1')).rejects.toThrow(error);
      expect(prisma.corporacao.findUnique).toHaveBeenCalledWith({ 
        where: { id: '1' } 
      });
    });
  });
});