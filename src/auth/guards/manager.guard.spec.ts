import { ExecutionContext } from '@nestjs/common';
import { ManagerGuard } from './manager.guard';

describe('ManagerGuard', () => {
  let guard: ManagerGuard;

  beforeEach(() => {
    guard = new ManagerGuard();
  });

  function criarContextoSimulado(roleUser?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user: roleUser ? { role: roleUser } : undefined, // ✅ era manager, corrigido para user
        }),
      }),
      switchToRpc: jest.fn(),
      switchToWs: jest.fn(),
      getClass: jest.fn(),
      getHandler: jest.fn(),
      getArgs: jest.fn(),
      getArgByIndex: jest.fn(),
      getType: jest.fn(),
    } as unknown as ExecutionContext;
  }

  it('deve permitir acesso se o usuário tiver role MANAGER', () => {
    const contexto = criarContextoSimulado('MANAGER');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(true);
  });

  it('deve negar acesso se o usuário tiver outro role', () => {
    const contexto = criarContextoSimulado('ADMIN');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });

  it('deve negar acesso se não houver usuário na requisição', () => {
    const contexto = criarContextoSimulado(undefined);
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });
});
