import { Test, TestingModule } from '@nestjs/testing';
import { PrismaModule } from './prisma.module';
import { PrismaService } from './prisma.service';

describe('PrismaModule (mock)', () => {
  let module: TestingModule;
  let service: PrismaService;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [PrismaModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        usuario: { findMany: jest.fn().mockResolvedValue([{ id: 1, nome: 'Mock' }]) },
      })
      .compile();

    service = module.get<PrismaService>(PrismaService);
  });

  it('deve compilar o módulo', () => {
    expect(module).toBeDefined();
  });

  it('deve injetar o PrismaService', () => {
    expect(service).toBeDefined();
  });

  it('deve usar mock do findMany', async () => {
    const users = await service.usuario.findMany();
    expect(users).toEqual([{ id: 1, nome: 'Mock' }]);
  });
});