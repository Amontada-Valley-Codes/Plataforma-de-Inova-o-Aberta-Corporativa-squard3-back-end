import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosService } from './desafios.service';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service'; // 🔁 ajuste esse caminho se necessário
import { Opcao } from '@prisma/client';

// DTOs direto no teste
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
  let prisma: {
    desafio: {
      findUnique: jest.Mock;
      create: jest.Mock;
      findMany: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    // 🧪 Prisma mockado
    prisma = {
      desafio: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DesafiosService,
        {
          provide: PrismaService, // ✅ fornecendo como classe, não como string
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<DesafiosService>(DesafiosService);
  });

  describe('create', () => {
    it('deve criar um desafio com sucesso', async () => {
      prisma.desafio.findUnique.mockResolvedValueOnce({ id: mockDesafio.corporacaoId });
      prisma.desafio.create.mockResolvedValueOnce(mockDesafio);

      const resultado = await service.create(mockDesafio);
      expect(resultado).toEqual(mockDesafio);
      expect(prisma.desafio.create).toHaveBeenCalledWith({ data: mockDesafio });
    });

    it('deve lançar erro se a corporação não existir', async () => {
      prisma.desafio.findUnique.mockResolvedValueOnce(null);

      await expect(service.create(mockDesafio)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAllByEnterprise', () => {
    it('deve retornar desafios por corporação', async () => {
      prisma.desafio.findMany.mockResolvedValueOnce([mockDesafio]);

      const resultado = await service.findAllByEnterprise('corp-1');
      expect(resultado).toEqual([mockDesafio]);
    });
  });

  describe('findAllPublics', () => {
    it('deve retornar desafios públicos', async () => {
      prisma.desafio.findMany.mockResolvedValueOnce([
        {
          id: 'desafio-1',
          nome: 'Teste',
          tema: 'Inovação',
          dataDeFim: new Date(),
          corporacao: { nome: 'Corp Teste' },
        },
      ]);

      const resultado = await service.findAllPublics();
      expect(resultado).toHaveLength(1);
    });
  });

  describe('findOne', () => {
    it('deve retornar um desafio específico', async () => {
      prisma.desafio.findUnique.mockResolvedValueOnce(mockDesafio);

      const resultado = await service.findOne('desafio-1', true);
      expect(resultado).toEqual(mockDesafio);
    });

    it('deve lançar erro se desafio não for encontrado', async () => {
      prisma.desafio.findUnique.mockResolvedValueOnce(null);

      await expect(service.findOne('id-invalido')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('deve atualizar um desafio com sucesso', async () => {
      const updateData: UpdateDesafioDto = { nome: 'Atualizado' };
      prisma.desafio.update.mockResolvedValueOnce({ ...mockDesafio, ...updateData });

      const resultado = await service.update('desafio-1', updateData);
      expect(resultado.nome).toBe('Atualizado');
    });

    it('deve lançar erro se o desafio não for encontrado', async () => {
      prisma.desafio.update.mockRejectedValueOnce(new Error());

      await expect(service.update('invalido', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deve deletar um desafio', async () => {
      prisma.desafio.delete.mockResolvedValueOnce(mockDesafio);

      const resultado = await service.remove('desafio-1');
      expect(resultado).toEqual(mockDesafio);
    });

    it('deve lançar erro se o desafio não existir', async () => {
      prisma.desafio.delete.mockRejectedValueOnce(new Error());

      await expect(service.remove('invalido')).rejects.toThrow(NotFoundException);
    });
  });
});
