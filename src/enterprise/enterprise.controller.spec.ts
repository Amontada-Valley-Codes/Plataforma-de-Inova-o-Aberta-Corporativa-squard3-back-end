import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseController } from './enterprise.controller';
import { EnterpriseService } from './enterprise.service';
import { CloudinaryService } from './cloudinary.service';
import { BadRequestException } from '@nestjs/common';
import { EnterpriseResponseDto } from './dto/enterprise-response.dto';

// Mocks
const mockEnterpriseService = {
  cadastrarEnterprise: jest.fn(),
  pegarEmpresa: jest.fn(),
  deleteEnterprise: jest.fn(),
};

const mockCloudinaryService = {
  uploadImage: jest.fn(),
};

const mockUser = { corporationId: 'corp-123' };

describe('EnterpriseController', () => {
  let controller: EnterpriseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnterpriseController],
      providers: [
        { provide: EnterpriseService, useValue: mockEnterpriseService },
        { provide: CloudinaryService, useValue: mockCloudinaryService }
      ]
    }).compile();

    controller = module.get<EnterpriseController>(EnterpriseController);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -------------------------------
  // REGISTRAR EMPRESA
  // -------------------------------
  describe('registrarEmpresa', () => {
    it('deve lançar BadRequestException se não enviar arquivo', async () => {
      await expect(controller.registrarEmpresa({}, undefined))
        .rejects
        .toThrow(BadRequestException);
    });

    it('deve registrar empresa com sucesso', async () => {
      const fakeFile = { buffer: Buffer.from('image') };
      const data = {
        cnpj: '40.950.838/0002-41',
        legalName: 'Amontada Valley',
        foundationDate: '2022-04-07',
        mainAddress: 'Rua X',
        sector: 'tecnologia',
        size: 'pequeno',
      };

      const imageUrl = 'http://cloud.fake/logo.png';

      mockCloudinaryService.uploadImage.mockResolvedValue(imageUrl);

      mockEnterpriseService.cadastrarEnterprise.mockResolvedValue({
        id: 'enterprise-1',
        ...data,
        logo: [imageUrl]
      });

      const result = await controller.registrarEmpresa(data, fakeFile);

      expect(mockCloudinaryService.uploadImage).toHaveBeenCalledWith(fakeFile.buffer);

      expect(mockEnterpriseService.cadastrarEnterprise).toHaveBeenCalledWith({
        ...data,
        foundationDate: data.foundationDate,
        logo: [imageUrl]
      });

      expect(result).toBeInstanceOf(EnterpriseResponseDto);
      expect(result).toMatchObject({
        id: 'enterprise-1',
        cnpj: data.cnpj,
        legalName: data.legalName,
        sector: data.sector,
        size: data.size,
        logo: [imageUrl]
      });
    });
  });

  // -------------------------------
  // LISTAR EMPRESA
  // -------------------------------
  describe('listarEmpresa', () => {
    it('deve retornar os dados da empresa do usuário logado', async () => {
      const enterprise = { id: 'enterprise-1', legalName: 'Amontada Valley' };

      mockEnterpriseService.pegarEmpresa.mockResolvedValue(enterprise);

      const result = await controller.listarEmpresa(mockUser);

      expect(mockEnterpriseService.pegarEmpresa)
        .toHaveBeenCalledWith(mockUser.corporationId);

      expect(result).toBeInstanceOf(EnterpriseResponseDto);
      expect(result).toMatchObject(enterprise);
    });
  });

  // -------------------------------
  // REMOVER EMPRESA
  // -------------------------------
  describe('removeEnterprise', () => {
    it('deve remover empresa e retornar os dados dela', async () => {
      const enterprise = { id: 'enterprise-1', legalName: 'Removida' };

      mockEnterpriseService.deleteEnterprise.mockResolvedValue(enterprise);

      const result = await controller.removeEnterprise('enterprise-1');

      expect(mockEnterpriseService.deleteEnterprise)
        .toHaveBeenCalledWith('enterprise-1');

      expect(result).toBeInstanceOf(EnterpriseResponseDto);
      expect(result).toMatchObject(enterprise);
    });
  });
});
