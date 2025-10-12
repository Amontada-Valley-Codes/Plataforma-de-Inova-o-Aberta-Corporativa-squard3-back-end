import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

jest.mock('@nestjs/core', () => ({
  NestFactory: {
    create: jest.fn().mockResolvedValue({
      useGlobalPipes: jest.fn(),
      enableCors: jest.fn(),
      listen: jest.fn().mockResolvedValue(undefined),
    }),
  },
}));

jest.mock('@nestjs/swagger', () => {
  const actualSwagger = jest.requireActual('@nestjs/swagger');
  return {
    ...actualSwagger,
    SwaggerModule: {
      createDocument: jest.fn(),
      setup: jest.fn(),
    },
    DocumentBuilder: jest.fn().mockImplementation(() => ({
      setTitle: jest.fn().mockReturnThis(),
      setDescription: jest.fn().mockReturnThis(),
      setVersion: jest.fn().mockReturnThis(),
      addBearerAuth: jest.fn().mockReturnThis(),
      build: jest.fn().mockReturnValue({}),
    })),
  };
});

const prismaMock = {
  user: { findMany: jest.fn() },
  challenges: { findMany: jest.fn() },
  enterprise: { findMany: jest.fn() },
  startups: { findMany: jest.fn() },
  invite: { findMany: jest.fn() },
};

const mailerMock = {
  sendMail: jest.fn().mockResolvedValue(true),
};

const configMock = {
  get: jest.fn((key: string) => {
    const env = {
      EMAIL_USER: 'test@example.com',
      EMAIL_PASS: 'password',
    };
    return env[key];
  }),
};


describe('main.ts (App totalmente mockado)', () => {
  it('deve inicializar a aplicação sem erros', async () => {
    require('./main.ts');

    expect(NestFactory.create).toHaveBeenCalledWith(AppModule);

    const appInstance = (NestFactory.create as jest.Mock).mock.results[0].value;
    const resolvedApp = await appInstance;

    expect(resolvedApp.listen).toHaveBeenCalled();
  });
});
