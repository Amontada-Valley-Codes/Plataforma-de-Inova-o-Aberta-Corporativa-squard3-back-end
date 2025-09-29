import { Test, TestingModule } from '@nestjs/testing';
import { StartupsService } from './startups.service';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';
import * as path from 'path';
import { Estagio } from '@prisma/client';

// Mock do Prisma
const mockPrisma = {
  startup: {
    upsert: jest.fn(),
    findMany: jest.fn(),
  },
};

// Mock do fs e path
jest.mock('fs');
jest.mock('path');

describe('StartupsService', () => {
  let service: StartupsService;

  const mockData = [
    {
      cnpj: '123',
      nome: 'Startup 1',
      tecnologias: 'Node',
      segmentoDeAtuacao: 'Tech',
      problemasQueResolve: 'Teste',
      estagioDeMaturidade: Estagio.IDEACAO,
    },
    {
      cnpj: '456',
      nome: 'Startup 2',
      tecnologias: 'Java',
      segmentoDeAtuacao: 'Edu',
      problemasQueResolve: 'Teste2',
      estagioDeMaturidade: Estagio.OPERACAO,
    },
  ];

  beforeAll(() => {
    // Mock global do console
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StartupsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<StartupsService>(StartupsService);
    jest.clearAllMocks();
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  describe('importarStartupJson', () => {
    it('deve importar startups com sucesso', async () => {
      (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockData));
      (path.join as jest.Mock).mockReturnValue('mockPath/startups.json');

      await service.importarStartupJson();

      expect(fs.readFileSync).toHaveBeenCalledWith('mockPath/startups.json', 'utf-8');
      expect(mockPrisma.startup.upsert).toHaveBeenCalledTimes(mockData.length);
    });

    it('deve tratar arquivo inexistente (ENOENT)', async () => {
      (fs.readFileSync as jest.Mock).mockImplementation(() => {
        const error: any = new Error('File not found');
        error.code = 'ENOENT';
        throw error;
      });

      await service.importarStartupJson();
      expect(fs.readFileSync).toHaveBeenCalled();
    });

    it('deve tratar JSON inválido (SyntaxError)', async () => {
      (fs.readFileSync as jest.Mock).mockReturnValue('INVALID JSON');

      await service.importarStartupJson();
      expect(fs.readFileSync).toHaveBeenCalled();
    });

    it('deve tratar erro inesperado no upsert', async () => {
      (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockData));
      // Faz o primeiro upsert falhar
      mockPrisma.startup.upsert.mockRejectedValueOnce(new Error('Erro upsert'));

      await service.importarStartupJson();
      expect(mockPrisma.startup.upsert).toHaveBeenCalled();
    });

    it('deve tratar outro erro inesperado', async () => {
      (fs.readFileSync as jest.Mock).mockImplementation(() => { throw new Error('Outro erro'); });

      await service.importarStartupJson();
      expect(fs.readFileSync).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('deve buscar todas startups sem filtros', async () => {
      mockPrisma.startup.findMany.mockResolvedValue(mockData);

      const result = await service.findAll({});

      expect(result).toEqual(mockData);
      expect(mockPrisma.startup.findMany).toHaveBeenCalledWith({
        where: {
          tecnologias: undefined,
          segmentoDeAtuacao: undefined,
          problemasQueResolve: undefined,
          estagioDeMaturidade: undefined,
        },
      });
    });

    it('deve buscar startups com filtros', async () => {
      mockPrisma.startup.findMany.mockResolvedValue(mockData);

      const filters = {
        tecnologia: 'Node',
        setor: 'Tech',
        problema: 'Teste',
        estagio: Estagio.IDEACAO,
      };

      const result = await service.findAll(filters);

      expect(result).toEqual(mockData);
      expect(mockPrisma.startup.findMany).toHaveBeenCalledWith({
        where: {
          tecnologias: { contains: 'Node', mode: 'insensitive' },
          segmentoDeAtuacao: { contains: 'Tech', mode: 'insensitive' },
          problemasQueResolve: { contains: 'Teste', mode: 'insensitive' },
          estagioDeMaturidade: Estagio.IDEACAO,
        },
      });
    });
  });

  describe('findByName', () => {
    it('deve buscar startups por nome', async () => {
      mockPrisma.startup.findMany.mockResolvedValue(mockData);

      const result = await service.findByName('Startup');

      expect(result).toEqual(mockData);
      expect(mockPrisma.startup.findMany).toHaveBeenCalledWith({
        where: { nome: { contains: 'Startup', mode: 'insensitive' } },
      });
    });
  });

  describe('onModuleInit', () => {
    it('deve chamar importarStartupJson ao inicializar', async () => {
      const spy = jest.spyOn(service, 'importarStartupJson').mockResolvedValue();
      await service.onModuleInit();
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });
});
