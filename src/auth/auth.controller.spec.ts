import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterUserDto } from './dto/register.dto';
import { UserRole } from '@prisma/client';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  // Mock do AuthService
  const mockAuthService = {
    login: jest.fn(),
    registerUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('deve chamar authService.login e retornar o resultado', async () => {
      const loginDto: LoginDto = {
        email: 'user@example.com',
        password: 'password123',
      };

      const loginResponse = {
        access_token: 'jwt-token',
      };

      mockAuthService.login.mockResolvedValue(loginResponse);

      const result = await authController.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toBe(loginResponse);
    });
  });

  describe('registerUser', () => {
    it('deve chamar authService.registerUser e retornar o resultado', async () => {
      const registerDto: RegisterUserDto = {
        name: 'User Test',
        email: 'user@example.com',
        password: 'password123',
        role: UserRole.COMMON,
        corporationId: "1",
      };

      const createdUser = {
        id: 1,
        name: 'User Test',
        email: 'user@example.com',
        role: UserRole.COMMON,
      };

      mockAuthService.registerUser.mockResolvedValue(createdUser);

      const result = await authController.registerUser(registerDto);

      expect(authService.registerUser).toHaveBeenCalledWith(registerDto);
      expect(result).toBe(createdUser);
    });
  });
});