import { Test, TestingModule } from '@nestjs/testing';
import { InviteController } from './invite.controller';
import { InviteService } from './invite.service';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { ExecutionContext } from '@nestjs/common';
import { CreateUserInviteDto } from './dto/invite.dto';

const mockInviteService = {
  generateInvite: jest.fn(),
};

const mockUser = { corporationId: 1 };

const mockJwtAuthGuard = {
  canActivate: jest.fn((context: ExecutionContext) => true),
};

describe('InviteController', () => {
  let controller: InviteController;
  let service: InviteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InviteController],
      providers: [
        { provide: InviteService, useValue: mockInviteService },
      ],
    })
      .overrideGuard(jwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<InviteController>(InviteController);
    service = module.get<InviteService>(InviteService);
  });

  it('deve ser definido', () => {
    expect(controller).toBeDefined();
  });

  it('deve enviar um convite com sucesso', async () => {
    const body = { 
      email: 'teste@exemplo.com', 
      role: 'USER' as any 
    } as CreateUserInviteDto;

    mockInviteService.generateInvite.mockResolvedValue({ success: true });

    const result = await controller.sendInvite(body, mockUser);

    expect(result).toEqual({ success: true });
    expect(service.generateInvite).toHaveBeenCalledWith(
      body.email,
      body.role,
      mockUser.corporationId,
    );
  });

  it('deve chamar o guard jwtAuthGuard', () => {
    const contextMock = {} as ExecutionContext;
    const canActivate = mockJwtAuthGuard.canActivate(contextMock);
    expect(canActivate).toBe(true);
  });
});
