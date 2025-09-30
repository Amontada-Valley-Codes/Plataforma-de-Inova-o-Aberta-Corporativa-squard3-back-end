import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

jest.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    nome: 'Teste',
    email: 'test@example.com',
    password: 'hashed_password',
    role: Role.COMUM,
    corporacaoId: 123,
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('fake_token'),
  };

  const mockPrismaService = {
    usuario: {
      findUnique: jest.fn(),
      create: jest.fn(),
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
      mockPrismaService.usuario.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.validateUser('test@example.com', 'password');
      expect(result).toEqual(mockUser);
      expect(mockPrismaService.usuario.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('deve lançar UnauthorizedException se o usuário não for encontrado', async () => {
      mockPrismaService.usuario.findUnique.mockResolvedValue(null);

      await expect(authService.validateUser('notfound@example.com', 'pass')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('deve lançar UnauthorizedException se a senha não estiver definida', async () => {
      mockPrismaService.usuario.findUnique.mockResolvedValue({ ...mockUser, password: null });

      await expect(authService.validateUser('test@example.com', 'pass')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('deve lançar UnauthorizedException se a senha não bater', async () => {
      mockPrismaService.usuario.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.validateUser('test@example.com', 'wrongpass')).rejects.toThrow(
        UnauthorizedException,
      );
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
        corporacaoId: mockUser.corporacaoId,
      });
      expect(result).toEqual({ access_token: 'fake_token' });
    });
  });

  describe('registerUser', () => {
    it('deve criar e retornar novo usuário se email não existir', async () => {
      const dto = {
        nome: 'Novo',
        email: 'novo@example.com',
        password: 'senha123',
        role: Role.COMUM,
        corporacaoId: "456",
      };

      mockPrismaService.usuario.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_pass');
      mockPrismaService.usuario.create.mockResolvedValue({
        id: 2,
        nome: 'Novo',
        email: 'novo@example.com',
        role: Role.COMUM,
      });

      const result = await authService.registerUser(dto);

      expect(bcrypt.hash).toHaveBeenCalledWith('senha123', 10);
      expect(mockPrismaService.usuario.create).toHaveBeenCalledWith({
        data: {
          nome: dto.nome,
          email: dto.email,
          password: 'hashed_pass',
          corporacaoId: dto.corporacaoId,
          role: dto.role,
        },
        select: {
          id: true,
          nome: true,
          email: true,
          role: true,
        },
      });

      expect(result).toEqual({
        id: 2,
        nome: 'Novo',
        email: 'novo@example.com',
        role: Role.COMUM,
      });
    });

    it('deve lançar ConflictException se o email já estiver em uso', async () => {
      mockPrismaService.usuario.findUnique.mockResolvedValue(mockUser);

      await expect(
        authService.registerUser({
          nome: 'Teste',
          email: 'test@example.com',
          password: 'pass',
          role: Role.COMUM,
          corporacaoId: "1",
        }),
      ).rejects.toThrow(ConflictException);
    });
  });
});