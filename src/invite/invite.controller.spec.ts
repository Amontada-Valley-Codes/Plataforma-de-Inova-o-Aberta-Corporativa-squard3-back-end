import { Test, TestingModule } from '@nestjs/testing';
import { InviteController } from './invite.controller';
import { InviteService } from './invite.service';
import { CreateUserInviteDto } from './dto/invite.dto';
import { InviteValidationResponse } from './dto/inviteReponse.dto';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { InviteRoleGuard } from '../auth/guards/invite.guard';
import { Public } from '../decorators/public.decorator';

// Mock do InviteService
const mockInviteService = {
  generateInvite: jest.fn(),
  validateInviteToken: jest.fn(),
};

// Mock das Guards
jest.mock('../auth/jwt.guard', () => ({
  jwtAuthGuard: jest.fn().mockImplementation(() => true),
}));
jest.mock('../auth/guards/invite.guard', () => ({
  InviteRoleGuard: jest.fn().mockImplementation(() => true),
}));

describe('InviteController', () => {
  let controller: InviteController;
  let service: typeof mockInviteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InviteController],
      providers: [
        { provide: InviteService, useValue: mockInviteService },
      ],
    }).compile();

    controller = module.get<InviteController>(InviteController);
    service = module.get<InviteService>(InviteService) as unknown as typeof mockInviteService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendInvite', () => {
    it('should call generateInvite with correct parameters', async () => {
      const mockUser = { corporationId: 'corp123' };
      const mockBody: CreateUserInviteDto = {
        email: 'test@example.com',
        role: 'COMMON', // Deve estar de acordo com UserRole
      };
      service.generateInvite.mockResolvedValue({ inviteLink: 'link123' });

      const result = await controller.sendInvite(mockBody, mockUser);

      expect(service.generateInvite).toHaveBeenCalledWith(
        mockBody.email,
        mockBody.role,
        mockUser.corporationId,
      );
      expect(result).toEqual({ inviteLink: 'link123' });
    });
  });

  describe('validateToken', () => {
    it('should throw BadRequestException if token not provided', async () => {
      // Use string vazia em vez de null
      await expect(controller.validateToken('')).rejects.toThrow(
        'Token de convite não fornecido.',
      );
    });

    it('should return payload if token is valid', async () => {
      const mockPayload = {
        email: 'test@example.com',
        role: 'COMMON',
        corporationId: 'corp123',
      };
      service.validateInviteToken.mockResolvedValue(mockPayload);

      const result: InviteValidationResponse = await controller.validateToken('token123');

      expect(service.validateInviteToken).toHaveBeenCalledWith('token123');
      expect(result).toEqual({
        isValid: true,
        email: mockPayload.email,
        role: mockPayload.role,
        corporationId: mockPayload.corporationId,
      });
    });
  });
});
