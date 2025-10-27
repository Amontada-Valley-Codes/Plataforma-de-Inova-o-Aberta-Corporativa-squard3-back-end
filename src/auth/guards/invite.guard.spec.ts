import { Test, TestingModule } from '@nestjs/testing';
import { InviteRoleGuard } from './invite.guard';
import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

// 🧩 Mock do Prisma (para manter o mesmo padrão do projeto)
const PrismaServiceMock = {
  user: {
    findUnique: jest.fn(),
  },
} as unknown as PrismaService;

describe('InviteRoleGuard', () => {
  let guard: InviteRoleGuard;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InviteRoleGuard,
        { provide: PrismaService, useValue: PrismaServiceMock },
      ],
    }).compile();

    guard = module.get<InviteRoleGuard>(InviteRoleGuard);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // 🧠 Helper para criar um mock de ExecutionContext
  const mockContext = (userRole: UserRole, invitedRole: UserRole) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          user: { role: userRole },
          body: { role: invitedRole },
        }),
      }),
    }) as unknown as ExecutionContext;

  // ✅ Caso 1 — ADMIN pode convidar qualquer um
  it('deve permitir que ADMIN convide um MANAGER', () => {
    const context = mockContext(UserRole.ADMIN, UserRole.MANAGER);
    const result = guard.canActivate(context);
    expect(result).toBe(true);
  });

  // ✅ Caso 2 — MANAGER pode convidar EVALUATOR
  it('deve permitir que MANAGER convide um EVALUATOR', () => {
    const context = mockContext(UserRole.MANAGER, UserRole.EVALUATOR);
    const result = guard.canActivate(context);
    expect(result).toBe(true);
  });

  // ❌ Caso 3 — MANAGER tentando convidar ADMIN → deve falhar
  it('deve lançar ForbiddenException se MANAGER tentar convidar ADMIN', () => {
    const context = mockContext(UserRole.MANAGER, UserRole.ADMIN);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      /MANAGER não pode convidar um ADMIN/,
    );
  });

  // ❌ Caso 4 — EVALUATOR tentando convidar COMMON → deve falhar
  it('deve lançar ForbiddenException se EVALUATOR tentar convidar qualquer um', () => {
    const context = mockContext(UserRole.EVALUATOR, UserRole.COMMON);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      /EVALUATOR não tem permissão/,
    );
  });

  // ❌ Caso 5 — COMMON tentando convidar STARTUP_MEMBER → deve falhar
  it('deve lançar ForbiddenException se COMMON tentar convidar alguém', () => {
    const context = mockContext(UserRole.COMMON, UserRole.STARTUP_MEMBER);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      /COMMON não tem permissão/,
    );
  });

  // ❌ Caso 6 — STARTUP_MEMBER tentando convidar qualquer um → deve falhar
  it('deve lançar ForbiddenException se STARTUP_MEMBER tentar convidar qualquer um', () => {
    const context = mockContext(UserRole.STARTUP_MEMBER, UserRole.COMMON);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context)).toThrow(
      /STARTUP_MEMBER não tem permissão/,
    );
  });
});
