import { Test, TestingModule } from '@nestjs/testing';
import { PocService } from './poc.service';
import { PrismaService } from '../prisma/prisma.service';
import { FileService } from '../file/file.service';

describe('PocService', () => {
  let service: PocService;

  // Mock do Prisma
  const prismaMock = {
    poc: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  // Mock do serviço de arquivos
  const fileServiceMock = {
    uploadFile: jest.fn(),
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PocService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: FileService, useValue: fileServiceMock },
      ],
    }).compile();

    service = module.get<PocService>(PocService);
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });
});
