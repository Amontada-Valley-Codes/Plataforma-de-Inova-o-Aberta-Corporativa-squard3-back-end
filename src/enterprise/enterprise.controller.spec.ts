import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseController } from './enterprise.controller';
import { EnterpriseService } from './enterprise.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';

describe('EnterpriseController', () => {
  let controller: EnterpriseController;
  let service: jest.Mocked<EnterpriseService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EnterpriseController],
      providers: [
        {
          provide: EnterpriseService,
          useValue: {
            cadastrarEnterprise: jest.fn(),
            pegarEmpresa: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<EnterpriseController>(EnterpriseController);
    service = module.get(EnterpriseService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve registrar uma empresa', async () => {
    const dto: CreateEnterpriseDto = {
      cnpj: '12345678000100',
      legalName: 'Empresa Teste',
      tradingName: 'Empresa Fantasia',
      mainAddress: 'Rua A, 123',
      sector: 'Tecnologia',
      size: 'Pequeno',
      mainPhone: '123456789',
      generalEmail: 'teste@empresa.com',
      website: 'https://empresa.com',
    };
    const mockResult = { id: '1', ...dto } as any;

    service.cadastrarEnterprise.mockResolvedValue(mockResult);

    const result = await controller.registrarEmpresa(dto);

    expect(service.cadastrarEnterprise).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockResult);
  });

  it('deve listar a empresa do usuário', async () => {
    const user = { corporationId: '1' };
    const mockResult = { id: '1', legalName: 'Empresa Teste' } as any;

    service.pegarEmpresa.mockResolvedValue(mockResult);

    const result = await controller.listarEmpresa(user);

    expect(service.pegarEmpresa).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockResult);
  });
});
