import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosModule } from './desafios.module';
import { DesafiosService } from './desafios.service';
import { DesafiosController } from './desafios.controller';
import { PrismaService } from '../prisma/prisma.service';

describe('DesafiosModule', () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [DesafiosModule],
    }).compile();
  });

  it('Deve compilar o módulo DesafiosModule', () => {
    expect(module).toBeDefined();
  });

  it('Deve ter o DesafiosService registrado', () => {
    const service = module.get<DesafiosService>(DesafiosService);
    expect(service).toBeDefined();
  });

  it('Deve ter o DesafiosController registrado', () => {
    const controller = module.get<DesafiosController>(DesafiosController);
    expect(controller).toBeDefined();
  });

  it('Deve ter o PrismaService registrado', () => {
    const prisma = module.get<PrismaService>(PrismaService);
    expect(prisma).toBeDefined();
  });
});
