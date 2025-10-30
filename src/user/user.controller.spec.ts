import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@prisma/client';

describe('UserController', () => {
  let controller: UserController;
  let service: UserService;

  // Mock do serviço que o controller usa
  const mockUserService = {
    getAllUser: jest.fn(),
    getAllUserByCorporation: jest.fn(),
    getUserById: jest.fn(),
    deleteUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    service = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('findAllUser', () => {
    it('deve retornar todos os usuários se o papel for ADMIN', async () => {
      const usuario = { role: UserRole.ADMIN };
      const mockUsuarios = [{ id: '1', nome: 'Jonatas' }];
      mockUserService.getAllUser.mockResolvedValue(mockUsuarios);

      const resultado = await controller.findAllUser(usuario);

      expect(resultado).toEqual(mockUsuarios);
      expect(mockUserService.getAllUser).toHaveBeenCalled();
    });

    it('deve retornar os usuários da empresa se o papel for MANAGER', async () => {
      const usuario = { role: UserRole.MANAGER, corporationId: '123' };
      const mockUsuarios = [{ id: '1', nome: 'Maria' }];
      mockUserService.getAllUserByCorporation.mockResolvedValue(mockUsuarios);

      const resultado = await controller.findAllUser(usuario);

      expect(resultado).toEqual(mockUsuarios);
      expect(mockUserService.getAllUserByCorporation).toHaveBeenCalledWith('123');
    });

    it('deve lançar UnauthorizedException se o papel não for ADMIN nem MANAGER', async () => {
      const usuario = { role: UserRole.COMMON };
      await expect(controller.findAllUser(usuario)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('findUserById', () => {
    it('deve retornar um usuário pelo ID', async () => {
      const mockUsuario = { id: '1', nome: 'Jonatas' };
      mockUserService.getUserById.mockResolvedValue(mockUsuario);

      const resultado = await controller.findUserById('1');

      expect(resultado).toEqual(mockUsuario);
      expect(mockUserService.getUserById).toHaveBeenCalledWith('1');
    });
  });

  describe('removeUser', () => {
    it('deve deletar um usuário pelo ID', async () => {
      const mockUsuarioDeletado = { id: '1', nome: 'Jonatas' };
      mockUserService.deleteUser.mockResolvedValue(mockUsuarioDeletado);

      const resultado = await controller.removeUser('1');

      expect(resultado).toEqual(mockUsuarioDeletado);
      expect(mockUserService.deleteUser).toHaveBeenCalledWith('1');
    });
  });
});
