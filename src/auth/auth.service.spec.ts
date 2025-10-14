import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@prisma/client';

// Mock global do bcrypt
jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    name: 'Teste',
    email: 'test@example.com',
    password: 'hashed_password',
    role: UserRole.COMMON,
    corporationId: 123,
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('fake_token'),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    corporation: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('deve retornar o usuário se email e senha forem válidos', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.validateUser('test@example.com', 'password');
      expect(result).toEqual(mockUser);
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('deve lançar UnauthorizedException se o usuário não for encontrado', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.validateUser('notfound@example.com', 'pass'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('deve lançar UnauthorizedException se a senha não estiver definida', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ ...mockUser, password: null });

      await expect(
        authService.validateUser('test@example.com', 'pass'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('deve lançar UnauthorizedException se a senha não bater', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        authService.validateUser('test@example.com', 'wrongpass'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    it('deve retornar access_token com payload válido', async () => {
      jest.spyOn(authService, 'validateUser').mockResolvedValue(mockUser as any);

      const result = await authService.login({
        email: 'test@example.com',
        password: 'password',
      });

      expect(authService.validateUser).toHaveBeenCalledWith('test@example.com', 'password');
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
        corporationId: mockUser.corporationId,
      });
      expect(result).toEqual({ access_token: 'fake_token' });
    });
  });

  describe('registerUser', () => {
    it('deve criar e retornar novo usuário se email não existir', async () => {
      const dto = {
        name: 'Novo',
        email: 'novo@example.com',
        password: 'senha123',
        role: UserRole.COMMON,
        corporationId: '456',
      };

      // ✅ Mocka que a corporação existe
      mockPrismaService.corporation.findUnique.mockResolvedValue({ id: 456 });

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pass');
      mockPrismaService.user.create.mockResolvedValue({
        id: 2,
        name: 'Novo',
        email: 'novo@example.com',
        role: UserRole.COMMON,
      });

      const result = await authService.registerUser(dto);

      expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          name: dto.name,
          email: dto.email,
          password: 'hashed_pass',
          corporationId: dto.corporationId,
          role: dto.role,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      expect(result).toEqual({
        id: 2,
        name: 'Novo',
        email: 'novo@example.com',
        role: UserRole.COMMON,
      });
    });

    it('deve lançar ConflictException se o email já estiver em uso', async () => {
      // ✅ Mocka que a corporação existe
      mockPrismaService.corporation.findUnique.mockResolvedValue({ id: 1 });

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        authService.registerUser({
          name: 'Teste',
          email: 'test@example.com',
          password: 'pass',
          role: UserRole.COMMON,
          corporationId: '1',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('deve lançar NotFoundException se a corporação não existir', async () => {
      mockPrismaService.corporation.findUnique.mockResolvedValue(null);

      await expect(
        authService.registerUser({
          name: 'Erro',
          email: 'erro@example.com',
          password: 'senha',
          role: UserRole.COMMON,
          corporationId: '999',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
