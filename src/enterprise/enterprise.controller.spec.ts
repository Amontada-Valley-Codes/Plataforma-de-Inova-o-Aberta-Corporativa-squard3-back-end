import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseController } from './enterprise.controller';
import { EnterpriseService } from './enterprise.service';
import { CloudinaryService } from './cloudinary.service';
import { BadRequestException } from '@nestjs/common';

// Criando mocks manuais para os serviços
const mockEnterpriseService = {
  cadastrarEnterprise: jest.fn(),
  pegarEmpresa: jest.fn(),
};

const mockCloudinaryService = {
  uploadImage: jest.fn(),
};

// Mock para o decorador GetUser (simulando usuário autenticado)
const mockUser = { corporationId: 'corporation-123' };

describe('EnterpriseController', () => {
  let controller: EnterpriseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnterpriseController],
      providers: [
        { provide: EnterpriseService, useValue: mockEnterpriseService },
        { provide: CloudinaryService, useValue: mockCloudinaryService },
      ],
    }).compile();

    controller = module.get<EnterpriseController>(EnterpriseController);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registrarEmpresa', () => {
    it('deve lançar BadRequestException se não enviar arquivo', async () => {
      await expect(controller.registrarEmpresa({}, undefined)).rejects.toThrow(BadRequestException);
    });

    it('deve chamar cloudinaryService.uploadImage e enterpriseService.cadastrarEnterprise com dados corretos', async () => {
      const fakeFile = { buffer: Buffer.from('fake-image') };
      const data = {
        cnpj: '40.950.838/0002-41',
        legalName: 'Amontada Valley Tecnologia e Empreededorismo',
        foundationDate: '2022-04-07',
        mainAddress: 'Rua Jose Maria de Queiroz, 181, Centro, Amontada, CE',
        sector: 'tecnologia',
        size: 'pequeno',
      };
      const imageUrl = 'http://cloudinary.com/fakeimageurl.jpg';

      mockCloudinaryService.uploadImage.mockResolvedValue(imageUrl);
      mockEnterpriseService.cadastrarEnterprise.mockResolvedValue({ id: 'enterprise-123', ...data, logo: [imageUrl] });

      const result = await controller.registrarEmpresa(data, fakeFile);

      expect(mockCloudinaryService.uploadImage).toHaveBeenCalledWith(fakeFile.buffer);

      expect(mockEnterpriseService.cadastrarEnterprise).toHaveBeenCalledWith({
        ...data,
        foundationDate: new Date(data.foundationDate),
        logo: [imageUrl],
      });

      expect(result).toEqual({ id: 'enterprise-123', ...data, logo: [imageUrl] });
    });
  });

  describe('listarEmpresa', () => {
    it('deve chamar pegarEmpresa com corporationId do usuário e retornar a empresa', async () => {
      const enterprise = { id: 'enterprise-123', legalName: 'Empresa X' };
      mockEnterpriseService.pegarEmpresa.mockResolvedValue(enterprise);

      const result = await controller.listarEmpresa(mockUser);

      expect(mockEnterpriseService.pegarEmpresa).toHaveBeenCalledWith(mockUser.corporationId);
      expect(result).toEqual(enterprise);
    });
  });
});
