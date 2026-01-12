import { Test, TestingModule } from '@nestjs/testing';
import { ProfileService } from './profile.service';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';

describe('ProfileService (100% coverage)', () => {
  let service: ProfileService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
    jest.clearAllMocks();
  });

  // -------------------------------------------------------
  // FIND ONE
  // -------------------------------------------------------
  describe('findOne', () => {
    it('should return undefined if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      const result = await service.findOne('user-1');
      expect(result).toBeUndefined();
    });

    it('should return user with corporation info', async () => {
      const user = {
        id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'COMMON',
        corporation: {
          id: 'corp-1',
          tradingName: 'Corp Ltd',
          cnpj: '123',
          generalEmail: 'corp@example.com',
          foundationDate: '2020-01-01',
          website: 'corp.com',
          sector: 'Tech',
        },
        startup: null,
      };
      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne('user-1');
      const companyInfo = result?.companyInformation as { type: string; data: any };

      expect(companyInfo.type).toBe('Corporation');
      expect(companyInfo.data).toEqual(user.corporation);
    });

    it('should return user with startup info', async () => {
      const user = {
        id: 'user-2',
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'COMMON',
        corporation: null,
        startup: {
          id: 'startup-1',
          name: 'Startup Inc',
          cnpj: '456',
          contactEmail: 'contact@startup.com',
          areaOfExpertise: 'AI',
        },
      };
      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne('user-2');
      const companyInfo = result?.companyInformation as { type: string; data: any };

      expect(companyInfo.type).toBe('Startup');
      expect(companyInfo.data).toEqual(user.startup);
    });

    it('should return user without companyInformation if no corporation or startup', async () => {
      const user = {
        id: 'user-3',
        name: 'No Company',
        email: 'nocompany@example.com',
        role: 'COMMON',
        corporation: null,
        startup: null,
      };

      mockPrisma.user.findUnique.mockResolvedValue(user);

      const result = await service.findOne('user-3');
      expect(result).toBeDefined();
      expect(result?.companyInformation).toBeNull();
    });
  });

  // -------------------------------------------------------
  // UPDATE
  // -------------------------------------------------------
  describe('update', () => {
    it('should update user if found', async () => {
      const user = { id: 'user-1', name: 'Old Name' };
      mockPrisma.user.findUnique.mockResolvedValue(user);
      mockPrisma.user.update.mockResolvedValue({ ...user, name: 'New Name' });

      const result = await service.update('user-1', { name: 'New Name' });
      expect(result.name).toBe('New Name');
    });

    it('should throw NotFoundException if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.update('user-1', { name: 'New Name' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  // -------------------------------------------------------
  // CHANGE PASSWORD
  // -------------------------------------------------------
  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const oldHashed = await bcrypt.hash('oldpass', 10);
      const user = { id: 'user-1', password: oldHashed };
      mockPrisma.user.findUnique.mockResolvedValue(user);
      mockPrisma.user.update.mockResolvedValue({ id: 'user-1', email: 'email@example.com' });

      await service.changePassword('user-1', {
        currentPassword: 'oldpass',
        newPassword: 'newpass123',
        confirmNewPassword: 'newpass123',
      });

      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException if new passwords do not match', async () => {
      await expect(service.changePassword('user-1', {
        currentPassword: 'oldpass',
        newPassword: '123',
        confirmNewPassword: '456',
      })).rejects.toThrow(BadRequestException);
    });

    it('should throw UnauthorizedException if current password is wrong', async () => {
      const oldHashed = await bcrypt.hash('oldpass', 10);
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', password: oldHashed });

      await expect(service.changePassword('user-1', {
        currentPassword: 'wrongpass',
        newPassword: '123456',
        confirmNewPassword: '123456',
      })).rejects.toThrow(UnauthorizedException);
    });

    it('should throw BadRequestException if new password is same as old', async () => {
      const hashed = await bcrypt.hash('samepass', 10);
      const user = { id: 'user-1', password: hashed };

      mockPrisma.user.findUnique.mockResolvedValue(user);

      await expect(
        service.changePassword('user-1', {
          currentPassword: 'samepass',
          newPassword: 'samepass',
          confirmNewPassword: 'samepass',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should hash and update new password correctly', async () => {
      const oldHash = await bcrypt.hash('oldpass', 10);
      const user = { id: 'user-1', password: oldHash };

      mockPrisma.user.findUnique.mockResolvedValue(user);
      mockPrisma.user.update.mockResolvedValue({ id: 'user-1', email: 'email@example.com' });

      await service.changePassword('user-1', {
        currentPassword: 'oldpass',
        newPassword: 'newpass123',
        confirmNewPassword: 'newpass123',
      });

      expect(mockPrisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: expect.objectContaining({ password: expect.any(String) }),
        }),
      );
    });

    it('should reach bcrypt.compare for same new password and throw BadRequestException', async () => {
      const hashed = await bcrypt.hash('password123', 10);
      const user = { id: 'user-1', password: hashed };

      mockPrisma.user.findUnique.mockResolvedValue(user);
      jest.spyOn(bcrypt, 'compare')
        .mockImplementationOnce(async () => true) // current password OK
        .mockImplementationOnce(async () => true); // new password igual à antiga

      await expect(
        service.changePassword('user-1', {
          currentPassword: 'password123',
          newPassword: 'password123',
          confirmNewPassword: 'password123',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // -------------------------------------------------------
  // REMOVE
  // -------------------------------------------------------
  describe('remove', () => {
    it('should call delete if user found', () => {
      const user = { id: 'user-1' };
      mockPrisma.user.findUnique.mockReturnValue(user);
      mockPrisma.user.delete.mockReturnValue(user);

      const result = service.remove('user-1');
      expect(mockPrisma.user.delete).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(result).toEqual(user);
    });

    it('should return deleted user when found', () => {
      const user = { id: 'user-1' };
      mockPrisma.user.findUnique.mockReturnValue(user);
      mockPrisma.user.delete.mockReturnValue(user);

      const result = service.remove('user-1');
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException if user not found (sync)', () => {
      mockPrisma.user.findUnique.mockReturnValue(null);
      expect(() => service.remove('user-404')).toThrow(NotFoundException);
    });
  });
});
