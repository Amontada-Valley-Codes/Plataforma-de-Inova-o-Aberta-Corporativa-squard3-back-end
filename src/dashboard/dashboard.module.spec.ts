import { Test, TestingModule } from '@nestjs/testing';
import { DashboardModule } from './dashboard.module';

describe('DashboardModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [DashboardModule],
    }).compile();
  });

  it('deve compilar o módulo corretamente', () => {
    expect(module).toBeDefined();
  });
});
