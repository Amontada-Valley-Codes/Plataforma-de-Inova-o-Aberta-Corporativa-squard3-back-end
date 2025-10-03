import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosService } from './desafios.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { Funil, Opcao } from '@prisma/client';

type CreateDesafioDto = {
  id?: string;
  nome: string;
  tema: string;
  publicar: Opcao;
  dataDeInicio: Date;
  dataDeFim: Date;
  corporacaoId: string;
};

type UpdateDesafioDto = Partial<CreateDesafioDto>;

const mockDesafio = {
  id: 'desafio-1',
  nome: 'Desafio Teste',
  tema: 'Tecnologia',
  publicar: Opcao.PUBLICO,
  dataDeInicio: new Date(),
  dataDeFim: new Date(),
  corporacaoId: 'corp-1',
};

describe('DesafiosService', () => {
  let service: DesafiosService;
  let prisma: any; // forçando any para poder usar mockResolvedValue

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DesafiosService,
        {
          provide: PrismaService,
          useValue: {
            desafio: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
            conexao: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<DesafiosService>(DesafiosService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve criar um desafio', async () => {
    const dto = { nome: 'Desafio Teste' };
    prisma.desafio.create.mockResolvedValue({ id: '1', ...dto });

    const result = await service.create(dto as any, 'corp1');
    expect(result).toEqual({ id: '1', nome: 'Desafio Teste' });
    expect(prisma.desafio.create).toHaveBeenCalled();
  });

  it('deve listar desafios por corporação', async () => {
    prisma.desafio.findMany.mockResolvedValue([{ id: '1' }]);
    const result = await service.findAllByEnterprise('corp1');
    expect(result).toEqual([{ id: '1' }]);
  });

  it('deve listar desafios públicos', async () => {
    prisma.desafio.findMany.mockResolvedValue([{ id: '1', nome: 'Desafio Público' }]);
    const result = await service.findAllPublics();
    expect(result).toEqual([{ id: '1', nome: 'Desafio Público' }]);
  });

  it('deve retornar um desafio por id', async () => {
    prisma.desafio.findUnique.mockResolvedValue({ id: '1', nome: 'Desafio' });
    const result = await service.findOne('1', true, 'corp1');
    expect(result).toEqual({ id: '1', nome: 'Desafio' });
  });

  it('deve lançar erro se desafio não existir em findOne', async () => {
    prisma.desafio.findUnique.mockResolvedValue(null);
    await expect(service.findOne('99', false, 'corp1')).rejects.toThrow(NotFoundException);
  });

  it('deve atualizar um desafio', async () => {
    prisma.desafio.update.mockResolvedValue({ id: '1', nome: 'Atualizado' });
    const result = await service.update('1', { nome: 'Atualizado' } as any);
    expect(result).toEqual({ id: '1', nome: 'Atualizado' });
  });

  it('deve lançar erro se desafio não existir ao atualizar', async () => {
    prisma.desafio.update.mockRejectedValue(new Error());
    await expect(service.update('99', {} as any)).rejects.toThrow(NotFoundException);
  });

  it('deve remover um desafio', async () => {
    prisma.desafio.delete.mockResolvedValue({ id: '1' });
    const result = await service.remove('1');
    expect(result).toEqual({ id: '1' });
  });

  it('deve lançar erro se desafio não existir ao remover', async () => {
    prisma.desafio.delete.mockRejectedValue(new Error());
    await expect(service.remove('99')).rejects.toThrow(NotFoundException);
  });

  it('deve contar startups conectadas', async () => {
    prisma.conexao.findMany.mockResolvedValue([{ startupId: 's1' }, { startupId: 's2' }, { startupId: 's1' }]);
    const result = await service.contarStartupsConectadas('corp1');
    expect(result).toBe(2);
  });

  it('deve contar total de desafios criados', async () => {
    prisma.desafio.count.mockResolvedValue(5);
    const result = await service.countTotalCriados('corp1');
    expect(result).toBe(5);
  });

  it('deve contar desafios concluídos', async () => {
    prisma.desafio.count.mockResolvedValue(3);
    const result = await service.countConcluidos(true, 'corp1');
    expect(result).toBe(3);
    expect(prisma.desafio.count).toHaveBeenCalledWith({
      where: { corporacaoId: 'corp1', status: Funil.EXPERIMENTACAO },
    });
  });

  it('deve contar desafios pendentes', async () => {
    prisma.desafio.count.mockResolvedValue(2);
    const result = await service.countConcluidos(false, 'corp1');
    expect(result).toBe(2);
    expect(prisma.desafio.count).toHaveBeenCalledWith({
      where: { corporacaoId: 'corp1', status: { not: Funil.EXPERIMENTACAO } },
    });
  });

  it('deve contar desafios públicos', async () => {
    prisma.desafio.count.mockResolvedValue(4);
    const result = await service.countVisibilidade(Opcao.PUBLICO, 'corp1');
    expect(result).toBe(4);
  });

  it('deve contar desafios privados', async () => {
    prisma.desafio.count.mockResolvedValue(6);
    const result = await service.countVisibilidade(Opcao.RESTRITO, 'corp1');
    expect(result).toBe(6);
  });

  it('deve retornar estatísticas completas', async () => {
    jest.spyOn(service, 'contarStartupsConectadas').mockResolvedValue(2);
    jest.spyOn(service, 'countTotalCriados').mockResolvedValue(5);
    jest.spyOn(service, 'countConcluidos').mockResolvedValueOnce(3).mockResolvedValueOnce(2);
    jest.spyOn(service, 'countVisibilidade').mockResolvedValueOnce(4).mockResolvedValueOnce(6);

    const result = await service.getEstatisticasDesafios('corp1');

    expect(result).toEqual({
      startupsConectadas: 2,
      totalCriados: 5,
      concluidos: 3,
      pendentes: 2,
      publicos: 4,
      privados: 6,
    });
  });
});
 