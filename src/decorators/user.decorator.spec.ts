// src/decorators/user.decorator.spec.ts
import { Controller, Get, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { GetUser } from './user.decorator';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

const mockUser: JwtPayload = {
  sub: '1',
  email: 'teste@teste.com',
  corporacaoId: '10',
  role: 'ADMIN',
};

// Controller fake só para testes do decorator
@Controller()
class TestController {
  @Get('all')
  getUser(@GetUser() user: keyof JwtPayload) {
    return user;
  }

  @Get('email')
  getUserEmail(@GetUser('email') email: string) {
    return email;
  }

  @Get('corporacaoId')
  getCorporacaoId(@GetUser('corporacaoId') corporacaoId: string) {
    return corporacaoId;
  }
}

describe('GetUser decorator integrado', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TestController],
    }).compile();

    app = moduleRef.createNestApplication();

    // Middleware fake para adicionar o user no request
    app.use((req, res, next) => {
      req.user = mockUser;
      next();
    });

    await app.init();
  });

  it('deve retornar todo o usuário', async () => {
    const res = await request(app.getHttpServer()).get('/all');
    expect(res.body).toEqual(mockUser);
  });

  it('deve retornar apenas o email', async () => {
    const res = await request(app.getHttpServer()).get('/email');
    expect(res.text).toBe(mockUser.email);
  });

  it('deve retornar apenas a corporacaoId', async () => {
    const res = await request(app.getHttpServer()).get('/corporacaoId');
    expect(res.text).toBe(mockUser.corporacaoId);
  });

  afterAll(async () => {
    await app.close();
  });
});
