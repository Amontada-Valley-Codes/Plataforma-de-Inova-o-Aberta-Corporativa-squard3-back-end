// src/user/user.module.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserModule } from './user.module';
import { UserService } from './user.service';
import { PrismaService } from '../prisma/prisma.service';

// Mock do bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn(async () => 'hashedPassword'),
}));

import * as bcrypt from 'bcrypt';

describe('UserModule com tudo mockado', () => {
  let module: TestingModule;
  let userService: UserService;
  let prismaMock: any;

  const OLD_ENV = process.env;

  beforeEach(async () => {
    process.env = { ...OLD_ENV };

    // Mock do Prisma
    prismaMock = {
      usuario: {
        upsert: jest.fn().mockResolvedValue({ id: 1, email: 'admin@test.com' }),
      },
    };

    jest.spyOn(console, 'log').mockImplementation(() => {});

    module = await Test.createTestingModule({
      imports: [UserModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    userService = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    process.env = OLD_ENV;
  });

  it('deve compilar o módulo', () => {
    expect(module).toBeDefined();
  });

  it('deve injetar UserService e PrismaService', () => {
    const prismaService = module.get<PrismaService>(PrismaService);
    expect(userService).toBeDefined();
    expect(prismaService).toBeDefined();
  });

  it('Seed deve criar admin se variáveis de ambiente existirem', async () => {
    process.env.ADMIN_INITIAL_EMAIL = 'admin@test.com';
    process.env.ADMIN_INITIAL_PASSWORD = '123456';

    await userService.Seed();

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
});
