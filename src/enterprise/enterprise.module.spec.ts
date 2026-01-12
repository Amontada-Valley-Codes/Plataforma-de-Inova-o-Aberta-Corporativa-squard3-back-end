import { Test, TestingModule } from '@nestjs/testing';
import { EnterpriseModule } from './enterprise.module';

describe('EnterpriseModule', () => {
  it('deve carregar o módulo', async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [EnterpriseModule],
    })
      .overrideProvider('PrismaService')
      .useValue({})
      .compile();

    expect(module).toBeDefined();
  });

  it('deve ser definido como classe', () => {
    expect(EnterpriseModule).toBeDefined();
  });
});
