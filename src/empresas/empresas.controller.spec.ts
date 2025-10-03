import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasController } from './empresas.controller';
import { EmpresasService } from './empresas.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';

describe('EmpresasController', () => {
  let controller: EmpresasController;
  let service: jest.Mocked<EmpresasService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmpresasController],
      providers: [
        {
          provide: EmpresasService,
          useValue: {
            cadastrarEmpresas: jest.fn(),
            pegarEmpresa: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<EmpresasController>(EmpresasController);
    service = module.get(EmpresasService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve registrar uma empresa', async () => {
    const dto: CreateEmpresasDto = {
      cnpj: '12345678000100',
      nomeLegal: 'Empresa Teste',
      nomeFantasia: 'Empresa Fantasia',
      enderecoPrincipal: 'Rua A, 123',
      setor: 'Tecnologia',
      porte: 'Pequeno',
      telefonePrincipal: '123456789',
      emailGeral: 'teste@empresa.com',
      website: 'https://empresa.com',
    };
    const mockResult = { id: '1', ...dto } as any;

    service.cadastrarEmpresas.mockResolvedValue(mockResult);

    const result = await controller.registrarEmpresa(dto);

    expect(service.cadastrarEmpresas).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockResult);
  });

  it('deve listar a empresa do usuário', async () => {
    const user = { corporacaoId: '1' };
    const mockResult = { id: '1', nomeLegal: 'Empresa Teste' } as any;

    service.pegarEmpresa.mockResolvedValue(mockResult);

    const result = await controller.listarEmpresa(user);

    expect(service.pegarEmpresa).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockResult);
  });
});
