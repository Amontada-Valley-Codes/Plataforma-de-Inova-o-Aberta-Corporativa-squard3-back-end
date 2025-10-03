import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn(async () => 'hashedPassword'),
}));

import * as bcrypt from 'bcrypt';

describe('UserService', () => {
  let service: UserService;
  let prismaMock: any;

  const OLD_ENV = process.env;

  beforeEach(async () => {
    process.env = { ...OLD_ENV };

    prismaMock = {
      usuario: {
        upsert: jest.fn().mockResolvedValue({ id: 1, email: 'admin@test.com' }),
      },
    };

    jest.spyOn(console, 'log').mockImplementation(() => {});

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    process.env = OLD_ENV;
  });

  it('deve instanciar o service', () => {
    expect(service).toBeDefined();
  });

  it('onModuleInit deve chamar Seed', async () => {
    const seedSpy = jest.spyOn(service, 'Seed');
    await service.onModuleInit();
    expect(seedSpy).toHaveBeenCalled();
  });

  it('Seed deve criar admin se variáveis de ambiente existirem', async () => {
    process.env.ADMIN_INITIAL_EMAIL = 'admin@test.com';
    process.env.ADMIN_INITIAL_PASSWORD = '123456';

    await service.Seed();

    expect(bcrypt.hash).toHaveBeenCalledWith('123456', 10);
    expect(prismaMock.usuario.upsert).toHaveBeenCalledWith({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        nome: 'Ninna Hub',
        email: 'admin@test.com',
        password: 'hashedPassword',
        role: 'ADMIN',
      },
    });

    expect(console.log).toHaveBeenCalledWith('admin cadastrado');
  });

  it('Seed não deve criar admin se variáveis de ambiente estiverem vazias', async () => {
    process.env.ADMIN_INITIAL_EMAIL = '';
    process.env.ADMIN_INITIAL_PASSWORD = '';

    await service.Seed();

    expect(prismaMock.usuario.upsert).not.toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalled();
  });

  it('Seed não deve criar admin se apenas o email estiver definido', async () => {
    process.env.ADMIN_INITIAL_EMAIL = 'admin@test.com';
    process.env.ADMIN_INITIAL_PASSWORD = '';

    await service.Seed();

    expect(prismaMock.usuario.upsert).not.toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalled();
  });

  it('Seed não deve criar admin se apenas a password estiver definida', async () => {
    process.env.ADMIN_INITIAL_EMAIL = '';
    process.env.ADMIN_INITIAL_PASSWORD = '123456';

    await service.Seed();

    expect(prismaMock.usuario.upsert).not.toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalled();
  });
});
