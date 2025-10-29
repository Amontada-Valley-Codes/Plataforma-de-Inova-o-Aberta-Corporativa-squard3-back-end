import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseController } from './enterprise.controller';
import { EnterpriseService } from './enterprise.service';
import { CloudinaryService } from './cloudinary.service';
import { BadRequestException } from '@nestjs/common';

// Mocks
const mockEnterpriseService = {
  cadastrarEnterprise: jest.fn(),
  pegarEmpresa: jest.fn(),
};

const mockCloudinaryService = {
  uploadImage: jest.fn(),
};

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
      mockEnterpriseService.cadastrarEnterprise.mockResolvedValue({
        id: 'enterprise-123',
        ...data,
        logo: [imageUrl],
      });

      const result = await controller.registrarEmpresa(data, fakeFile);

      expect(mockCloudinaryService.uploadImage).toHaveBeenCalledWith(fakeFile.buffer);

      expect(mockEnterpriseService.cadastrarEnterprise).toHaveBeenCalledWith({
        ...data,
        foundationDate: data.foundationDate,
        logo: [imageUrl],
      });

      // ✅ Aceita qualquer formato de string para a data e ignora propriedades extras do DTO
      expect(result).toMatchObject({
        id: 'enterprise-123',
        cnpj: data.cnpj,
        legalName: data.legalName,
        mainAddress: data.mainAddress,
        sector: data.sector,
        size: data.size,
        logo: [imageUrl],
        foundationDate: expect.any(String),
      });
    });
  });

  describe('listarEmpresa', () => {
    it('deve chamar pegarEmpresa com corporationId do usuário e retornar a empresa', async () => {
      const enterprise = { id: 'enterprise-123', legalName: 'Empresa X' };
      mockEnterpriseService.pegarEmpresa.mockResolvedValue(enterprise);

      const result = await controller.listarEmpresa(mockUser);

      expect(mockEnterpriseService.pegarEmpresa).toHaveBeenCalledWith(mockUser.corporationId);
      expect(result).toMatchObject(enterprise);
    });
  });
});
