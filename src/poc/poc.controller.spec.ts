import { Test, TestingModule } from '@nestjs/testing';
import { PocController } from './poc.controller';
import { PocService } from './poc.service';
import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { CreatePocDto } from './dto/create-poc.dto';
import { UpdatePocStatusDto } from './dto/update-poc-status.dto';
import { statusPOC } from '@prisma/client';

describe('PocController', () => {
  let controller: PocController;
  let mockPocService: any;

  beforeEach(async () => {
    mockPocService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findPaginedPocByCorporation: jest.fn(),
      findPaginedAllPoc: jest.fn(),
      findOne: jest.fn(),
      updateStatus: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PocController],
      providers: [
        {
          provide: PocService,
          useValue: mockPocService,
        },
      ],
    }).compile();

    controller = module.get<PocController>(PocController);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('deve lançar exceção se o arquivo não for enviado', async () => {
      const dto: CreatePocDto = {
        title: 'POC Teste',
        description: 'Descrição teste',
        contactPerson: 'João',
        challengeId: 'uuid-desafio',
      };

      await expect(controller.create(dto, null as any, { userId: 'user1', startupId: 'startup1' }))
        .rejects
        .toThrow(BadRequestException);
    });

    it('deve criar uma POC com sucesso', async () => {
      const dto: CreatePocDto = {
        title: 'POC Teste',
        description: 'Descrição teste',
        contactPerson: 'João',
        challengeId: 'uuid-desafio',
      };

      const file = { originalname: 'teste.pdf' } as Express.Multer.File;
      const user = { userId: 'user1', startupId: 'startup1' };

      const retornoEsperado = { id: 'poc1', ...dto };
      mockPocService.create.mockResolvedValue(retornoEsperado);

      const resultado = await controller.create(dto, file, user);

      expect(mockPocService.create).toHaveBeenCalledWith(dto, file, user.userId, user.startupId);
      expect(resultado).toEqual(retornoEsperado);
    });
  });

  describe('findAll', () => {
    it('deve retornar uma lista de POCs', async () => {
      const pocs = [{ id: '1', title: 'POC 1' }];
      mockPocService.findAll.mockResolvedValue(pocs);

      const resultado = await controller.findAll();

      expect(resultado).toEqual(expect.any(Array));
      expect(mockPocService.findAll).toHaveBeenCalled();
    });
  });

  describe('getPaginatedPocsByCorporation', () => {
    it('deve lançar exceção se page ou limit forem menores que 1', async () => {
      await expect(controller.getPaginatedPocsByCorporation(0, 10, { corporationId: 'corp1' }))
        .rejects
        .toThrow(HttpException);

      await expect(controller.getPaginatedPocsByCorporation(1, 0, { corporationId: 'corp1' }))
        .rejects
        .toThrow(HttpException);
    });

    it('deve retornar POCs paginadas', async () => {
      const retorno = { data: [], total: 0 };
      mockPocService.findPaginedPocByCorporation.mockResolvedValue(retorno);

      const resultado = await controller.getPaginatedPocsByCorporation(1, 10, { corporationId: 'corp1' });

      expect(mockPocService.findPaginedPocByCorporation).toHaveBeenCalledWith(1, 10, 'corp1');
      expect(resultado).toEqual(retorno);
    });
  });

  describe('getPaginatedPocsAll', () => {
    it('deve lançar exceção se page ou limit forem menores que 1', async () => {
      await expect(controller.getPaginatedPocsAll(0, 10)).rejects.toThrow(HttpException);
    });

    it('deve retornar POCs paginadas', async () => {
      const retorno = { data: [], total: 0 };
      mockPocService.findPaginedAllPoc.mockResolvedValue(retorno);

      const resultado = await controller.getPaginatedPocsAll(1, 10);

      expect(mockPocService.findPaginedAllPoc).toHaveBeenCalledWith(1, 10);
      expect(resultado).toEqual(retorno);
    });
  });

  describe('findOne', () => {
    it('deve retornar uma POC pelo ID', async () => {
      const poc = { id: '1', title: 'POC 1' };
      mockPocService.findOne.mockResolvedValue(poc);

      const resultado = await controller.findOne('1');

      expect(mockPocService.findOne).toHaveBeenCalledWith('1');
      expect(resultado).toEqual(expect.objectContaining(poc));
    });
  });

  describe('updateStatus', () => {
    it('deve atualizar o status de uma POC', async () => {
      const dto: UpdatePocStatusDto = { status: statusPOC.ACCEPTED }; // ✅ Enum usado corretamente
      const retorno = { id: 'poc-1', status: statusPOC.ACCEPTED };

      mockPocService.updateStatus.mockResolvedValue(retorno);

      const resultado = await controller.updateStatus('poc-1', dto);

      expect(mockPocService.updateStatus).toHaveBeenCalledWith('poc-1', dto.status);
      expect(resultado).toEqual(retorno);
    });
  });

  describe('delete', () => {
    it('deve deletar uma POC pelo ID', async () => {
      mockPocService.delete.mockResolvedValue(undefined);

      await controller.delete('poc-1');

      expect(mockPocService.delete).toHaveBeenCalledWith('poc-1');
    });
  });
});
