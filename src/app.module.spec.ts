import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { MailerService } from '@nestjs-modules/mailer';

describe('AppModule', () => {
  let module: TestingModule;

  beforeAll(async () => {
    const prismaServiceMock = {
    };

    const mailerServiceMock = {
      sendMail: jest.fn(),
    };

    module = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaServiceMock)
      .overrideProvider(MailerService)
      .useValue(mailerServiceMock)
      .compile();
  });

  it('deve compilar o AppModule', () => {
    expect(module).toBeDefined();
  });
});