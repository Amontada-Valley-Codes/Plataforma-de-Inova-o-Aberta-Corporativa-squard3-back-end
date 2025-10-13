import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseService } from './enterprise.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnterpriseDto } from './dto/create-enterprise.dto';

describe('EnterpriseService', () => {
  let service: EnterpriseService;
  let prisma: { corporation: { create: jest.Mock; findUnique: jest.Mock } };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnterpriseService,
        {
          provide: PrismaService,
          useValue: {
            corporation: {
              create: jest.fn(),
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<EnterpriseService>(EnterpriseService);
    prisma = module.get(PrismaService) as any; // cast para 'any' ou tipagem de mock
  });

  it('deve cadastrar uma empresa', async () => {
    const dto: CreateEnterpriseDto = { legalName: 'Empresa Teste', cnpj: '123456789' } as any;
    const mockEmpresa = { id: '1', ...dto };

    prisma.corporation.create.mockResolvedValue(mockEmpresa);

    const result = await service.cadastrarEnterprise(dto);

    expect(prisma.corporation.create).toHaveBeenCalledWith({ data: dto });
    expect(result).toEqual(mockEmpresa);
  });

  it('deve pegar uma empresa pelo id', async () => {
    const mockEmpresa = { id: '1', legalName: 'Empresa Teste', cnpj: '123456789' };

    prisma.corporation.findUnique.mockResolvedValue(mockEmpresa);

    const result = await service.pegarEmpresa('1');

    expect(prisma.corporation.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
    expect(result).toEqual(mockEmpresa);
  });
});
