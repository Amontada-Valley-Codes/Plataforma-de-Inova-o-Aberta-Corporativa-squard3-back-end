
import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasModule } from './empresas.module';

describe('EmpresasModule', () => {
  it('deve compilar o módulo sem erros', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EmpresasModule],
    }).compile();

    expect(module).toBeDefined();
  });

  it('deve ter as dependências configuradas corretamente', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EmpresasModule],
    }).compile();

    const app = module.createNestApplication();
    await app.init();
    await app.close();

    expect(module).toBeDefined();
  });
});