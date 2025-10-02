import { Test, TestingModule } from '@nestjs/testing';
import { DesafiosModule } from './desafios.module';
import { DesafiosService } from './desafios.service';
import { DesafiosController } from './desafios.controller';
import { PrismaService } from '../prisma/prisma.service';

describe('DesafiosModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [DesafiosModule],
    }).compile();
  });

  it('deve compilar o módulo', () => {
    expect(module).toBeDefined();
  });

  it('deve ter DesafiosService registrado', () => {
    const service = module.get<DesafiosService>(DesafiosService);
    expect(service).toBeInstanceOf(DesafiosService);
  });

  it('deve ter DesafiosController registrado', () => {
    const controller = module.get<DesafiosController>(DesafiosController);
    expect(controller).toBeInstanceOf(DesafiosController);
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
