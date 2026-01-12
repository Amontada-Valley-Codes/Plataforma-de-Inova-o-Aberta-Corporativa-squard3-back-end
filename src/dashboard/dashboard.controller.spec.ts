import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { ChallengesService } from '../challenges/challenges.service';
import { EnterpriseService } from '../enterprise/enterprise.service';
import { StartupsService } from '../startups/startups.service';
import { UserService } from '../user/user.service';

describe('DashboardController', () => {
  let controller: DashboardController;

  // Mocks simples
  const mockChallengesService = { getEstatisticasChallenges: jest.fn() };
  const mockEnterpriseService = { pegarEmpresa: jest.fn(), countTotalCorporations: jest.fn() };
  const mockStartupsService = { countTotalStartups: jest.fn(), countStartupsByArea: jest.fn() };
  const mockUserService = { countCOMUN: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [
        { provide: ChallengesService, useValue: mockChallengesService },
        { provide: EnterpriseService, useValue: mockEnterpriseService },
        { provide: StartupsService, useValue: mockStartupsService },
        { provide: UserService, useValue: mockUserService },
      ],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getDashboardMetrics', () => {
    it('should return dashboard data correctly', async () => {
      const user = { corporationId: 1 };
      const challengesData = { total: 5 };
      const enterpriseData = { name: 'Empresa X' };

      mockChallengesService.getEstatisticasChallenges.mockResolvedValue(challengesData);
      mockEnterpriseService.pegarEmpresa.mockResolvedValue(enterpriseData);

      const result = await controller.getDashboardMetrics(user);

      expect(result).toEqual({ challenges: challengesData, empresa: enterpriseData });
    });
  });

  describe('getAdminDashboardMetrics', () => {
    it('should return admin dashboard metrics correctly', async () => {
      mockStartupsService.countTotalStartups.mockResolvedValue(10);
      mockStartupsService.countStartupsByArea.mockResolvedValue({ tech: 5 });
      mockEnterpriseService.countTotalCorporations.mockResolvedValue(3);
      mockUserService.countCOMUN.mockResolvedValue(7);

      const result = await controller.getAdminDashboardMetrics();

      expect(result).toEqual({
        totalStartups: 10,
        startupsByArea: { tech: 5 },
        totalCorporations: 3,
        totalManagers: 7,
      });
    });
  });
});
