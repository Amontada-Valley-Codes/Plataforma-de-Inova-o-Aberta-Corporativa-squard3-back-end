import { ForbiddenException } from '@nestjs/common';
import { InviteRoleGuard } from './invite.guard';
import { ExecutionContext } from '@nestjs/common';
import { UserRole } from '@prisma/client';

describe('InviteRoleGuard', () => {
  let guard: InviteRoleGuard;
  let mockContext: ExecutionContext;

  const mockRequest = (userRole: UserRole, invitedRole: UserRole) => ({
    user: { role: userRole },
    body: { role: invitedRole },
  });

  const createMockContext = (userRole: UserRole, invitedRole: UserRole): ExecutionContext => {
    return {
      switchToHttp: () => ({
        getRequest: () => mockRequest(userRole, invitedRole),
        getResponse: () => null,
        getNext: () => null,
      }),
      getClass: () => null,
      getHandler: () => null,
      getArgs: () => [],
      getArgByIndex: () => null,
      switchToRpc: () => null,
      switchToWs: () => null,
      getType: () => 'http',
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    guard = new InviteRoleGuard();
  });

  it('ADMIN pode convidar COMMON', () => {
    mockContext = createMockContext(UserRole.ADMIN, UserRole.COMMON);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('ADMIN pode convidar ADMIN', () => {
    mockContext = createMockContext(UserRole.ADMIN, UserRole.ADMIN);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('ADMIN pode convidar STARTUP_MEMBER', () => {
    mockContext = createMockContext(UserRole.ADMIN, UserRole.STARTUP_MEMBER);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('ADMIN pode convidar MANAGER', () => {
    mockContext = createMockContext(UserRole.ADMIN, UserRole.MANAGER);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('ADMIN pode convidar EVALUATOR', () => {
    mockContext = createMockContext(UserRole.ADMIN, UserRole.EVALUATOR);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('MANAGER pode convidar COMMON', () => {
    mockContext = createMockContext(UserRole.MANAGER, UserRole.COMMON);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('MANAGER pode convidar EVALUATOR', () => {
    mockContext = createMockContext(UserRole.MANAGER, UserRole.EVALUATOR);
    expect(guard.canActivate(mockContext)).toBe(true);
  });

  it('MANAGER NÃO pode convidar ADMIN', () => {
    mockContext = createMockContext(UserRole.MANAGER, UserRole.ADMIN);
    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException(`Usuário com papel MANAGER não pode convidar um ADMIN.`),
    );
  });

  it('EVALUATOR não pode convidar ninguém', () => {
    mockContext = createMockContext(UserRole.EVALUATOR, UserRole.COMMON);
    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException(`Usuário com papel EVALUATOR não tem permissão para enviar convites.`),
    );
  });

  it('COMMON não pode convidar ninguém', () => {
    mockContext = createMockContext(UserRole.COMMON, UserRole.MANAGER);
    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException(`Usuário com papel COMMON não tem permissão para enviar convites.`),
    );
  });

  it('STARTUP_MEMBER não pode convidar ninguém', () => {
    mockContext = createMockContext(UserRole.STARTUP_MEMBER, UserRole.ADMIN);
    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException(`Usuário com papel STARTUP_MEMBER não tem permissão para enviar convites.`),
    );
  });
});
