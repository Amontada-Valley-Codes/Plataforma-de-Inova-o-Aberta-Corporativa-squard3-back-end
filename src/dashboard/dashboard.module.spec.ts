// dashboard/dashboard.module.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { ChallengesService } from '../challenges/challenges.service';
import { EnterpriseService } from '../enterprise/enterprise.service';
import { StartupsService } from '../startups/startups.service';
import { UserService } from '../user/user.service';
import { Module } from '@nestjs/common';

// ---------- MOCK SERVICES ----------
const mockChallengesService = {
  findAll: jest.fn().mockResolvedValue([]),
};

const mockEnterpriseService = {
  findAll: jest.fn().mockResolvedValue([]),
};

const mockStartupsService = {
  findAll: jest.fn().mockResolvedValue([]),
};

const mockUserService = {
  findAll: jest.fn().mockResolvedValue([]),
};

// ---------- TEST MODULE ----------
@Module({
  controllers: [DashboardController],
  providers: [
    { provide: ChallengesService, useValue: mockChallengesService },
    { provide: EnterpriseService, useValue: mockEnterpriseService },
    { provide: StartupsService, useValue: mockStartupsService },
    { provide: UserService, useValue: mockUserService },
  ],
})
class TestDashboardModule {}

describe('DashboardModule', () => {
  let controller: DashboardController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [TestDashboardModule],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return empty arrays from services', async () => {
    const challenges = await mockChallengesService.findAll();
    const enterprises = await mockEnterpriseService.findAll();
    const startups = await mockStartupsService.findAll();
    const users = await mockUserService.findAll();

    expect(challenges).toEqual([]);
    expect(enterprises).toEqual([]);
    expect(startups).toEqual([]);
    expect(users).toEqual([]);
  });
});

