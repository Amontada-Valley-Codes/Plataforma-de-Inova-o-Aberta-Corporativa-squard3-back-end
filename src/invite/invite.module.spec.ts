import { Test, TestingModule } from '@nestjs/testing';
import { InviteModule } from './invite.module';
import { InviteService } from './invite.service';
import { InviteController } from './invite.controller';

describe('InviteModule', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [InviteModule],
    })
      .overrideProvider(InviteService)
      .useValue({})
      .compile();
  });

  it('deve ser definido', () => {
    expect(module).toBeDefined();
  });

  it('deve conter o InviteService', () => {
    const service = module.get<InviteService>(InviteService);
    expect(service).toBeDefined();
  });

  it('deve conter o InviteController', () => {
    const controller = module.get<InviteController>(InviteController);
    expect(controller).toBeDefined();
  });
});
