import { Test, TestingModule } from '@nestjs/testing';
import { StartupsModule } from './startups.module';
import { StartupsService } from './startups.service';
import { StartupsController } from './startups.controller';
import { PrismaService } from '../prisma/prisma.service';

const mockPrismaService = {
    startup: {
        findMany: jest.fn(),
        upsert: jest.fn(),
    },
};

describe('StartupsModule', () => {
    let module: TestingModule;

    beforeEach(async () => {
        module = await Test.createTestingModule({
            imports: [StartupsModule],
        })
            .overrideProvider(PrismaService) 
            .useValue(mockPrismaService)
            .compile();
    });

    it('deve ser definido', () => {
        expect(module).toBeDefined();
    });

    it('deve injetar StartupsService corretamente', () => {
        const service = module.get<StartupsService>(StartupsService);
        expect(service).toBeInstanceOf(StartupsService);
    });

    it('deve injetar StartupsController corretamente', () => {
        const controller = module.get<StartupsController>(StartupsController);
        expect(controller).toBeInstanceOf(StartupsController);
    });
});
