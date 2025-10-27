import { Test, TestingModule } from '@nestjs/testing';
import { PocController } from './poc.controller';
import { PocService } from './poc.service';

describe('PocController', () => {
  let controller: PocController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PocController],
      providers: [PocService],
    }).compile();

    controller = module.get<PocController>(PocController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
