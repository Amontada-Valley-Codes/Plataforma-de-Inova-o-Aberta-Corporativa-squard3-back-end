import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosController } from './desafios.controller';
import { DesafiosService } from './desafios.service';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';
import { Funil, Opcao } from '@prisma/client';

describe('DesafiosController', () => {
  let controller: DesafiosController;
  let service: jest.Mocked<DesafiosService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DesafiosController],
      providers: [
        {
          provide: DesafiosService,
          useValue: {
            create: jest.fn(),
            findAllByEnterprise: jest.fn(),
            findAllPublics: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<DesafiosController>(DesafiosController);
    service = module.get(DesafiosService);
  });

  it('deve criar um desafio', async () => {
    const dto: CreateDesafioDto = {
      nome: 'Teste',
      tema: 'Inovação',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      publicar: Opcao.PUBLICO,
    } as any;

    const user = { corporacaoId: 'corp123' };
    const mockResult = { 
      id: '1',
      ...dto,
      corporacaoId: 'corp123',
      status: Funil.EXPERIMENTACAO,
    };

    service.create.mockResolvedValue(mockResult);

    const result = await controller.create(dto, user);

    expect(service.create).toHaveBeenCalledWith(dto, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve listar desafios da corporação', async () => {
    const user = { corporacaoId: 'corp123' };
    const mockResult = [{
      id: '1',
      nome: 'Desafio 1',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      tema: 'Tema X',
      publicar: Opcao.PUBLICO,
      status: Funil.EXPERIMENTACAO,
      corporacaoId: 'corp123',
    }];

    service.findAllByEnterprise.mockResolvedValue(mockResult as any);

    const result = await controller.findAllByEnterprise(user);

    expect(service.findAllByEnterprise).toHaveBeenCalledWith('corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve listar desafios públicos', async () => {
    const mockResult = [{
      id: '1',
      nome: 'Publico',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      tema: 'Tema Público',
      publicar: Opcao.PUBLICO,
      status: Funil.EXPERIMENTACAO,
      corporacaoId: 'corp123',
      corporacao: { nomeLegal: 'Empresa X' },
    }];

    service.findAllPublics.mockResolvedValue(mockResult as any);

    const result = await controller.findAllPublics();

    expect(service.findAllPublics).toHaveBeenCalled();
    expect(result).toEqual(mockResult);
  });

  it('deve buscar um desafio por id', async () => {
    const user = { corporacaoId: 'corp123' };
    const mockResult = {
      id: '1',
      nome: 'Detalhado',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      tema: 'Tema X',
      publicar: Opcao.PUBLICO,
      status: Funil.EXPERIMENTACAO,
      corporacaoId: 'corp123',
    };

    service.findOne.mockResolvedValue(mockResult as any);

    const result = await controller.findOne('1', user);

    expect(service.findOne).toHaveBeenCalledWith('1', false, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve buscar um desafio com detalhes', async () => {
    const user = { corporacaoId: 'corp123' };
    const mockResult = {
      id: '1',
      nome: 'Com Detalhes',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      tema: 'Tema X',
      publicar: Opcao.PUBLICO,
      status: Funil.EXPERIMENTACAO,
      corporacaoId: 'corp123',
      corporacao: { nomeLegal: 'Empresa X' },
    };

    service.findOne.mockResolvedValue(mockResult as any);

    const result = await controller.findOneWithDetails('1', user);

    expect(service.findOne).toHaveBeenCalledWith('1', true, 'corp123');
    expect(result).toEqual(mockResult);
  });

  it('deve atualizar um desafio', async () => {
    const dto: UpdateDesafioDto = { nome: 'Atualizado' } as any;
    const mockResult = {
      id: '1',
      nome: 'Atualizado',
      dataDeInicio: new Date(),
      dataDeFim: new Date(),
      tema: 'Tema X',
      publicar: Opcao.PUBLICO,
      status: Funil.EXPERIMENTACAO,
      corporacaoId: 'corp123',
    };

    service.update.mockResolvedValue(mockResult as any);

    const result = await controller.update('1', dto);

    expect(service.update).toHaveBeenCalledWith('1', dto);
    expect(result).toEqual(mockResult);
  });

  it('deve remover um desafio', async () => {
    const mockResult = { id: '1' };

    service.remove.mockResolvedValue(mockResult as any);

    const result = await controller.remove('1');

    expect(service.remove).toHaveBeenCalledWith('1');
    expect(result).toEqual(mockResult);
  });
});
