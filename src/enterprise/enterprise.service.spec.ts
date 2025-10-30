import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { EnterpriseService } from './enterprise.service';
import { CloudinaryService } from './cloudinary.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';

describe('EnterpriseService', () => {
  let service: EnterpriseService;
  let prisma: PrismaService;
  let cloudinary: CloudinaryService;

  const mockPrisma = {
    corporation: {
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockCloudinary = {
    deleteImage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnterpriseService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CloudinaryService, useValue: mockCloudinary },
      ],
    }).compile();

    service = module.get<EnterpriseService>(EnterpriseService);
    prisma = module.get<PrismaService>(PrismaService);
    cloudinary = module.get<CloudinaryService>(CloudinaryService);

    jest.clearAllMocks();
  });

  // 🔧 Função utilitária
  function createMockEnterpriseDto(): CreateEnterpriseDto {
    return {
      size: 'Grande',
      foundationDate: '2020-01-01',
      legalName: 'Empresa Exemplo Ltda',
      cnpj: '12345678901234',
      sector: 'TECHNOLOGY',
      tradingName: 'Exemplo',
      generalEmail: 'contato@empresa.com',
      mainPhone: '999999999',
      website: 'https://empresa.com',
      mainAddress: 'Rua Exemplo, 123',
      logo: "foto",
    };
  }

  describe('cadastrarEnterprise', () => {
    it('deve lançar ConflictException se o CNPJ já existir', async () => {
      const dto = createMockEnterpriseDto();
      mockPrisma.corporation.findUnique.mockResolvedValueOnce({ id: '1', ...dto });

      await expect(service.cadastrarEnterprise(dto)).rejects.toThrow(ConflictException);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({
        where: { cnpj: dto.cnpj },
      });
      expect(mockPrisma.corporation.create).not.toHaveBeenCalled();
    });

    it('deve criar e retornar a empresa se o CNPJ não existir', async () => {
      const dto = createMockEnterpriseDto();

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(null);
      mockPrisma.corporation.create.mockResolvedValueOnce({ id: '1', ...dto });

      const result = await service.cadastrarEnterprise(dto);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({
        where: { cnpj: dto.cnpj },
      });

      expect(mockPrisma.corporation.create).toHaveBeenCalledWith({
        data: {
          size: dto.size,
          foundationDate: new Date('2020-01-01T00:00:00.000Z'),
          legalName: dto.legalName,
          cnpj: dto.cnpj,
          sector: dto.sector,
          tradingName: dto.tradingName,
          generalEmail: dto.generalEmail,
          mainPhone: dto.mainPhone,
          website: dto.website,
          mainAddress: dto.mainAddress,
          logo: dto.logo,
        },
      });

      expect(result).toEqual({ id: '1', ...dto });
    });
  });

  describe('pegarEmpresa', () => {
    it('deve retornar a empresa se encontrada', async () => {
      const id = '1';
      const company = { id, legalName: 'Empresa Exemplo Ltda' };

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(company);

      const result = await service.pegarEmpresa(id);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({ where: { id } });
      expect(result).toEqual(company);
    });

    it('deve retornar null se não encontrar', async () => {
      mockPrisma.corporation.findUnique.mockResolvedValueOnce(null);

      const result = await service.pegarEmpresa('999');

      expect(result).toBeNull();
    });
  });

  describe('deleteEnterprise', () => {
    it('deve deletar a empresa e remover as imagens', async () => {
      const id = '1';
      const enterprise = {
        id,
        logo: [{ public_id: 'abc123' }],
      };

      mockPrisma.corporation.findUnique.mockResolvedValueOnce(enterprise);
      mockCloudinary.deleteImage.mockResolvedValueOnce(true);
      mockPrisma.corporation.delete.mockResolvedValueOnce(enterprise);

      const result = await service.deleteEnterprise(id);

      expect(mockPrisma.corporation.findUnique).toHaveBeenCalledWith({ where: { id } });
      expect(mockCloudinary.deleteImage).toHaveBeenCalledWith('abc123');
      expect(mockPrisma.corporation.delete).toHaveBeenCalledWith({ where: { id } });
      expect(result).toEqual(enterprise);
    });

    it('deve lançar BadRequestException se empresa não encontrada', async () => {
      mockPrisma.corporation.findUnique.mockResolvedValueOnce(null);

      await expect(service.deleteEnterprise('999')).rejects.toThrow(BadRequestException);
    });
  });

  describe('countTotalCorporations', () => {
    it('deve retornar o total de corporações', async () => {
      mockPrisma.corporation.count.mockResolvedValueOnce(5);

      const result = await service.countTotalCorporations();

      expect(mockPrisma.corporation.count).toHaveBeenCalled();
      expect(result).toBe(5);
    });
  });
});
