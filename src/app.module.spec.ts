import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';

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

describe('AppModule (totalmente mockado)', () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider('PrismaService')
      .useValue(prismaMock)
      .overrideProvider('MailerService')
      .useValue(mailerMock)
      .overrideProvider('ConfigService')
      .useValue(configMock)
      .compile();
  });

  it('deve ser definido', () => {
    expect(module).toBeDefined();
  });
});
