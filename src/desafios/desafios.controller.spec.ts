import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosController } from './desafios.controller';
import { DesafiosService } from './desafios.service';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';

describe('DesafiosController', () => {
  let controller: DesafiosController;
  let service: DesafiosService;

  const mockDesafio = {
    id: 'desafio-1',
    nome: 'Desafio Teste',
    tema: 'Tecnologia',
    publicar: 'PUBLICO',
    dataDeInicio: new Date('2025-01-01'),
    dataDeFim: new Date('2025-12-31'),
    corporacaoId: 'corp-1',
    corporacao: { nome: 'Corp Teste' },
  };

  const mockCreateDto: CreateDesafioDto = {
    nome: 'Desafio Teste',
    tema: 'Tecnologia',
    publicar: 'PUBLICO',
    dataDeInicio: new Date('2025-01-01'),
    dataDeFim: new Date('2025-12-31'),
    corporacaoId: 'corp-1',
  };

  const mockUpdateDto: UpdateDesafioDto = {
    nome: 'Desafio Atualizado',
  };

  const mockService = {
    create: jest.fn(),
    findAllByEnterprise: jest.fn(),
    findAllPublics: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DesafiosController],
      providers: [
        {
          provide: DesafiosService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<DesafiosController>(DesafiosController);
    service = module.get<DesafiosService>(DesafiosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a desafio', async () => {
    mockService.create.mockResolvedValue(mockDesafio);

    const result = await controller.create(mockCreateDto);
    expect(result).toEqual(mockDesafio);
    expect(mockService.create).toHaveBeenCalledWith(mockCreateDto);
  });

  it('should get desafios by enterprise', async () => {
    mockService.findAllByEnterprise.mockResolvedValue([mockDesafio]);

    const result = await controller.findAllByEnterprise('corp-1');
    expect(result).toEqual([mockDesafio]);
    expect(mockService.findAllByEnterprise).toHaveBeenCalledWith('corp-1');
  });

  it('should get all public desafios', async () => {
    mockService.findAllPublics.mockResolvedValue([mockDesafio]);

    const result = await controller.findAllPublics();
    expect(result).toEqual([mockDesafio]);
    expect(mockService.findAllPublics).toHaveBeenCalled();
  });

  it('should get one desafio', async () => {
    mockService.findOne.mockResolvedValue(mockDesafio);

    const result = await controller.findOne('desafio-1');
    expect(result).toEqual(mockDesafio);
    expect(mockService.findOne).toHaveBeenCalledWith('desafio-1');
  });

  it('should get one desafio with details', async () => {
    mockService.findOne.mockResolvedValue(mockDesafio);

    const result = await controller.findOneWithDetails('desafio-1');
    expect(result).toEqual(mockDesafio);
    expect(mockService.findOne).toHaveBeenCalledWith('desafio-1', true);
  });

  it('should update a desafio', async () => {
    const updated = { ...mockDesafio, ...mockUpdateDto };
    mockService.update.mockResolvedValue(updated);

    const result = await controller.update('desafio-1', mockUpdateDto);
    expect(result).toEqual(updated);
    expect(mockService.update).toHaveBeenCalledWith('desafio-1', mockUpdateDto);
  });

  it('should remove a desafio', async () => {
    mockService.remove.mockResolvedValue(mockDesafio);

    const result = await controller.remove('desafio-1');
    expect(result).toEqual(mockDesafio);
    expect(mockService.remove).toHaveBeenCalledWith('desafio-1');
  });
});