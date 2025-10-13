
import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseModule } from './enterprise.module';

describe('EnterpriseModule', () => {
  it('deve compilar o módulo sem erros', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnterpriseModule],
    }).compile();

    expect(module).toBeDefined();
  });

  it('deve ter as dependências configuradas corretamente', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnterpriseModule],
    }).compile();

    const app = module.createNestApplication();
    await app.init();
    await app.close();

    expect(module).toBeDefined();
  });
});