import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';

describe('EnterpriseService', () => {
  let service: EnterpriseService;
  let prisma: PrismaService;

  const mockPrisma = {
    corporation: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnterpriseService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<EnterpriseService>(EnterpriseService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  // Função utilitária para criar DTO completo
  function createMockEnterpriseDto(): CreateEnterpriseDto {
    return {
      cnpj: '12345678901234',
      legalName: 'Empresa Exemplo Ltda',
      logo: 'https://empresa.com/logo.png',
      mainAddress: 'Rua Exemplo, 123',
      sector: 'Tecnologia',
      size: 'Grande',
    };
  }

  describe('cadastrarEnterprise', () => {
    it('should throw ConflictException if CNPJ already exists', async () => {
      const dto = createMockEnterpriseDto();

      mockPrisma.corporation.findUnique.mockResolvedValueOnce({ id: '1', ...dto });

      await expect(service.cadastrarEnterprise(dto)).rejects.toThrow(ConflictException);
      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({
        where: { cnpj: dto.cnpj },
      });
      expect(mockPrisma.corporation.create).not.toHaveBeenCalled();
    });

    it('should create and return the new enterprise if CNPJ does not exist', async () => {
      const dto = createMockEnterpriseDto();

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(null);
      mockPrisma.corporation.create.mockResolvedValueOnce({ id: '1', ...dto });

      const result = await service.cadastrarEnterprise(dto);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({
        where: { cnpj: dto.cnpj },
      });
      expect(mockPrisma.corporation.create).toHaveBeenCalledWith({ data: dto });
      expect(result).toEqual({ id: '1', ...dto });
    });
  });

  describe('pegarEmpresa', () => {
    it('should return the company if found', async () => {
      const id = '1';
      const company = {
        id,
        cnpj: '12345678901234',
        legalName: 'Empresa Exemplo Ltda',
        logo: 'https://empresa.com/logo.png',
        mainAddress: 'Rua Exemplo, 123',
        sector: 'Tecnologia',
        size: 'Grande',
      };

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(company);

      const result = await service.pegarEmpresa(id);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({ where: { id } });
      expect(result).toEqual(company);
    });

    it('should return null if company not found', async () => {
      const id = '2';

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(null);

      const result = await service.pegarEmpresa(id);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({ where: { id } });
      expect(result).toBeNull();
    });
  });
});
