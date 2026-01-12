import { Test, TestingModule } from '@nestjs/testing';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

describe('ProfileController', () => {
  let controller: ProfileController;
  let service: {
    findOne: jest.Mock;
    update: jest.Mock;
    changePassword: jest.Mock;
    remove: jest.Mock;
  };

  // Usuário simulado
  const mockUser = { userId: 'usuario-123' };

  beforeEach(async () => {
    service = {
      findOne: jest.fn(),
      update: jest.fn(),
      changePassword: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [{ provide: ProfileService, useValue: service }],
    }).compile();

    controller = module.get<ProfileController>(ProfileController);
  });

  // ----------------------------------------------------------------
  describe('findOne', () => {
    it('deve retornar o perfil do usuário logado', async () => {
      const esperado = { id: mockUser.userId, nome: 'Jonatas', email: 'jonatas@email.com' };
      service.findOne.mockResolvedValue(esperado);

      const resultado = await controller.findOne(mockUser);

      expect(service.findOne).toHaveBeenCalledWith(mockUser.userId);
      expect(resultado).toEqual(esperado);
    });
  });

  // ----------------------------------------------------------------
  describe('update', () => {
    it('deve atualizar o perfil do usuário e retornar o novo perfil', async () => {
      const dto: UpdateProfileDto = { name: 'Novo Nome', email: 'novo@email.com' };
      const esperado = { id: mockUser.userId, ...dto };

      service.update.mockResolvedValue(esperado);

      // ⚠️ Se o controller usa user.id (não user.userId), altere aqui:
      const resultado = await controller.update({ id: mockUser.userId }, dto);

      expect(service.update).toHaveBeenCalledWith(mockUser.userId, dto);
      expect(resultado).toEqual(esperado);
    });
  });

  // ----------------------------------------------------------------
  describe('updatePassword', () => {
    it('deve alterar a senha do usuário com sucesso', async () => {
      const dto: ChangePasswordDto = {
        currentPassword: 'senhaAntiga',
        newPassword: 'senhaNova123',
        confirmNewPassword: 'senhaNova123',
      };

      service.changePassword.mockResolvedValue(undefined);

      await controller.updatePassword(mockUser, dto);

      expect(service.changePassword).toHaveBeenCalledWith(mockUser.userId, dto);
    });
  });

  // ----------------------------------------------------------------
  describe('remove', () => {
    it('deve remover o perfil do usuário logado', async () => {
      const esperado = { message: 'Perfil removido com sucesso' };
      service.remove.mockResolvedValue(esperado);

      // ⚠️ Se o controller usa user.id, altere aqui também
      const resultado = await controller.remove({ id: mockUser.userId });

      expect(service.remove).toHaveBeenCalledWith(mockUser.userId);
      expect(resultado).toEqual(esperado);
    });
  });
});
