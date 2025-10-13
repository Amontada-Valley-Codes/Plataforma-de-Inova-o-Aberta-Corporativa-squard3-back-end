import { Test, TestingModule } from '@nestjs/testing';
import { ChallengesModule } from './challenges.module';
import { ChallengesService } from './challenges.service';
import { ChallengesController } from './challenges.controller';
import { PrismaService } from '../prisma/prisma.service';

describe('ChallengesModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ChallengesModule],
    }).compile();
  });

  it('deve compilar o módulo', () => {
    expect(module).toBeDefined();
  });

  it('deve ter ChallengesService registrado', () => {
    const service = module.get<ChallengesService>(ChallengesService);
    expect(service).toBeInstanceOf(ChallengesService);
  });

  it('deve ter ChallengesController registrado', () => {
    const controller = module.get<ChallengesController>(ChallengesController);
    expect(controller).toBeInstanceOf(ChallengesController);
  });

  it('deve ter PrismaService registrado', () => {
    const prisma = module.get<PrismaService>(PrismaService);
    expect(prisma).toBeDefined(); // garante que o provider existe
  });

  it('deve ter PrismaService registrado', () => {
    const prisma = module.get<PrismaService>(PrismaService);
    expect(prisma).toBeDefined(); // cobre que o provider existe
  });

});
