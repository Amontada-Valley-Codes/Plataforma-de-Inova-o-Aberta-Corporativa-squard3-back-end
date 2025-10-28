import { Test, TestingModule } from '@nestjs/testing';
import { StartupsService } from './startups.service';
import { PrismaService } from '../prisma/prisma.service';
import { MaturityStage, StartupStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('fs');
jest.mock('path');
jest.mock('bcrypt', () => ({
  hash: jest.fn(() => Promise.resolve('senha_hash')),
}));

const startupMock = {
  id: 'startup1',
  name: 'Startup Exemplo',
  cnpj: '12345678000100',
  contactEmail: 'startup@exemplo.com',
  technologies: 'IA',
  areaOfExpertise: 'Saúde',
  problemsSolved: 'Automatização',
  maturityStage: MaturityStage.IDEATION,
  startupStatus: StartupStatus.APPROVED, 
  reason: null,
  location: "Rua Rafael de Oliveira",
  founders: ["Jefferson", "Ana"],
  pitch: "bla bla bla bla bla bla",
  links: ["link1", "link2"],
};

const usuarioMock = {
  id: 'usuario1',
  email: 'startup@exemplo.com',
  name: 'Membro Startup Exemplo',
  role: UserRole.STARTUP_MEMBER,
  password: 'senha_hash',
  startupId: 'startup1',
};

describe('StartupsService', () => {
  let service: StartupsService;
  let prisma: PrismaService;

  const prismaServiceMock = {
    startup: {
      create: jest.fn().mockResolvedValue(startupMock),
      upsert: jest.fn().mockResolvedValue(startupMock),
      update: jest.fn().mockResolvedValue({
        ...startupMock,
        startupStatus: StartupStatus.REJECTED,
        reason: 'Informações incompletas',
      }),
      findUnique: jest.fn().mockResolvedValue(startupMock),
      findMany: jest.fn().mockResolvedValue([startupMock]),
    },
    user: {
      create: jest.fn().mockResolvedValue(usuarioMock),
      upsert: jest.fn().mockResolvedValue(usuarioMock),
      findMany: jest.fn().mockResolvedValue([usuarioMock]),
    },
  };

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});


  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StartupsService,
        {
          provide: PrismaService,
          useValue: prismaServiceMock,
        },
      ],
    }).compile();

    service = module.get<StartupsService>(StartupsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar uma startup e um usuário associado', async () => {
      const startupCriada = await service.create(startupMock as any);
      expect(prisma.startup.create).toHaveBeenCalled();
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          startupId: startupMock.id,
          password: 'senha_hash',
        }),
      });
      expect(startupCriada).toEqual(startupMock);
    });
  });

  describe('updateStatus', () => {
    it('deve atualizar status da startup para REJECTED com razão', async () => {
      prisma.startup.update = jest.fn().mockResolvedValue({
        ...startupMock,
        StartupStatus: StartupStatus.REJECTED,
        reason: 'Informações incompletas',
      });

      const atualizada = await service.updateStatus('startup1', StartupStatus.REJECTED, 'Informações incompletas');
      expect(prisma.startup.update).toHaveBeenCalledWith({
        where: { id: 'startup1' },
        data: {
          startupStatus: StartupStatus.REJECTED,
          reason: 'Informações incompletas',
        },
      });
      expect(atualizada.StartupStatus).toEqual(StartupStatus.REJECTED);
    });

    it('deve limpar a razão se status for APPROVED', async () => {
      prisma.startup.update = jest.fn().mockResolvedValue({
        ...startupMock,
        StartupStatus: StartupStatus.APPROVED,
        reason: null,
      });

      prisma.user.findMany = jest.fn().mockResolvedValue([usuarioMock]);

      const atualizada = await service.updateStatus('startup1', StartupStatus.APPROVED);
      expect(atualizada.reason).toBeNull();
      expect(atualizada.StartupStatus).toEqual(StartupStatus.APPROVED);
    });

    it('deve lançar exceção se startup não for encontrada', async () => {
      prisma.startup.findUnique = jest.fn().mockResolvedValue(null);
      await expect(service.updateStatus('nao_existe', StartupStatus.REJECTED))
        .rejects
        .toThrow('Startup com ID nao_existe não encontrada.');
    });
  });

  describe('findAll', () => {
    it('deve retornar startups filtradas por setor', async () => {
      await service.findAll({ sector: 'Saúde' });
      expect(prisma.startup.findMany).toHaveBeenCalledWith({
        where: expect.objectContaining({
          areaOfExpertise: { contains: 'Saúde', mode: 'insensitive' },
          StartupStatus: StartupStatus.APPROVED,
        }),
      });
    });
  });

  describe('findByName', () => {
    it('deve buscar startups por nome', async () => {
      await service.findByName('Exemplo');
      expect(prisma.startup.findMany).toHaveBeenCalledWith({
        where: {
          StartupStatus: StartupStatus.APPROVED,
          name: { contains: 'Exemplo', mode: 'insensitive' },
        },
      });
    });
  });

  describe('importarStartupJson', () => {
    it('deve importar startups de um arquivo JSON', async () => {
      const jsonFalso = JSON.stringify([startupMock]);
      (fs.readFileSync as jest.Mock).mockReturnValue(jsonFalso);
      (path.join as jest.Mock).mockReturnValue('caminho/fake/startups.json');

      await service.importarStartupJson();

      expect(prisma.startup.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { cnpj: startupMock.cnpj },
        }),
      );
      expect(prisma.user.upsert).toHaveBeenCalled();
    });

    it('deve lidar com erro de arquivo não encontrado', async () => {
      (fs.readFileSync as jest.Mock).mockImplementation(() => {
        const erro = new Error('Arquivo não encontrado') as NodeJS.ErrnoException;
        erro.code = 'ENOENT';
        throw erro;
      });

      await service.importarStartupJson();
    });

    it('deve lidar com JSON inválido', async () => {
      (fs.readFileSync as jest.Mock).mockImplementation(() => '{ json inválido }');
      await service.importarStartupJson();
    });
  });
});
