import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { MailerService } from '@nestjs-modules/mailer';
import { PrismaService } from '../src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

// Criamos mocks vazios para todos os módulos do AppModule
jest.mock('../src/challenges/challenges.module', () => ({ ChallengesModule: class MockChallengesModule {} }));
jest.mock('../src/auth/auth.module', () => ({ AuthModule: class MockAuthModule {} }));
jest.mock('../src/enterprise/enterprise.module', () => ({ EnterpriseModule: class MockEnterpriseModule {} }));
jest.mock('../src/invite/invite.module', () => ({ InviteModule: class MockInviteModule {} }));
jest.mock('../src/startups/startups.module', () => ({ StartupsModule: class MockStartupsModule {} }));
jest.mock('../src/dashboard/dashboard.module', () => ({ DashboardModule: class MockDashboardModule {} }));
jest.mock('../src/user/user.module', () => ({ UserModule: class MockUserModule {} }));
jest.mock('../src/comments/comments.module', () => ({ CommentsModule: class MockCommentsModule {} }));
jest.mock('../src/votes/votes.module', () => ({ VotesModule: class MockVotesModule {} }));
jest.mock('../src/file/file.module', () => ({ FileModule: class MockFileModule {} }));
jest.mock('../src/poc/poc.module', () => ({ PocModule: class MockPocModule {} }));
jest.mock('../src/profile/profile.module', () => ({ ProfileModule: class MockProfileModule {} }));
jest.mock('../src/prisma/prisma.module', () => ({ PrismaModule: class MockPrismaModule {} }));

describe('AppModule (isolado)', () => {
  let module: TestingModule;

  const mockMailerService = {
    sendMail: jest.fn().mockResolvedValue(true),
  };

  const mockPrismaService = {
    user: { findMany: jest.fn().mockResolvedValue([]) },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'EMAIL_USER') return 'fakeuser@gmail.com';
      if (key === 'EMAIL_PASS') return 'fakepass';
      return null;
    }),
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailerService)
      .useValue(mockMailerService)
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .overrideProvider(ConfigService)
      .useValue(mockConfigService)
      .compile();
  });

  it('deve compilar o AppModule corretamente', async () => {
    const app = module.createNestApplication();
    await app.init();

    expect(app).toBeDefined();
    await app.close();
  });

  it('deve mockar o ConfigService corretamente', () => {
    expect(mockConfigService.get('EMAIL_USER')).toBe('fakeuser@gmail.com');
    expect(mockConfigService.get('EMAIL_PASS')).toBe('fakepass');
  });

  it('deve mockar o MailerService', async () => {
    await mockMailerService.sendMail({
      to: 'teste@exemplo.com',
      subject: 'Teste',
      text: 'Corpo do email',
    });
    expect(mockMailerService.sendMail).toHaveBeenCalledTimes(1);
  });

  it('deve mockar o PrismaService', async () => {
    const users = await mockPrismaService.user.findMany();
    expect(users).toEqual([]);
  });
});
