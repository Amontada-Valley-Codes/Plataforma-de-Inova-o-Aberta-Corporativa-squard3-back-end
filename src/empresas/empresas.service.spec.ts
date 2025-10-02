import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasService } from './empresas.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmpresasDto } from './dto/create-empresas.dto';

describe('EmpresasService', () => {
  let service: EmpresasService;
  let prisma: { corporacao: { create: jest.Mock; findUnique: jest.Mock } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmpresasService,
        {
          provide: PrismaService,
          useValue: {
            corporacao: {
              create: jest.fn(),
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<EmpresasService>(EmpresasService);
    prisma = module.get(PrismaService) as any; // cast para 'any' ou tipagem de mock
  });

  it('deve cadastrar uma empresa', async () => {
    const dto: CreateEmpresasDto = { nomeLegal: 'Empresa Teste', cnpj: '123456789' } as any;
    const mockEmpresa = { id: '1', ...dto };

    prisma.corporacao.create.mockResolvedValue(mockEmpresa);

    const result = await service.cadastrarEmpresas(dto);

    expect(prisma.corporacao.create).toHaveBeenCalledWith({ data: dto });
    expect(result).toEqual(mockEmpresa);
  });

  it('deve pegar uma empresa pelo id', async () => {
    const mockEmpresa = { id: '1', nomeLegal: 'Empresa Teste', cnpj: '123456789' };

    prisma.corporacao.findUnique.mockResolvedValue(mockEmpresa);

    const result = await service.pegarEmpresa('1');

    expect(prisma.corporacao.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
    expect(result).toEqual(mockEmpresa);
  });
});
