// src/auth/auth.module.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';

describe('AuthModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [AuthModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: jest.fn((key) => {
          if (key === 'SECRET_KEY') return 'test_secret';
        }),
      })
      .compile();
  });

  it('deve instanciar o módulo corretamente', async () => {
    const authService = module.get<AuthService>(AuthService);
    const authController = module.get<AuthController>(AuthController);
    const jwtService = module.get<JwtService>(JwtService);
    const prismaService = module.get<PrismaService>(PrismaService);
    const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);

    expect(authService).toBeDefined();
    expect(authController).toBeDefined();
    expect(jwtService).toBeDefined();
    expect(prismaService).toBeDefined();
    expect(jwtStrategy).toBeDefined();
  });
});
