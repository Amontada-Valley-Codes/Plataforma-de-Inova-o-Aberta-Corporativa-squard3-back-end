import { ExecutionContext } from '@nestjs/common';
import { UserGuard } from './gestor.guard';

describe('UserGuard', () => {
  let guard: UserGuard;

  beforeEach(() => {
    guard = new UserGuard();
  });

  function criarContextoSimulado(roleDoGestor?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          gestor: roleDoGestor ? { role: roleDoGestor } : undefined,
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

  it('deve permitir acesso se o gestor tiver role MANAGER', () => {
    const contexto = criarContextoSimulado('MANAGER');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(true);
  });

  it('deve negar acesso se o gestor tiver outro role', () => {
    const contexto = criarContextoSimulado('ADMIN');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });

  it('deve negar acesso se não houver gestor na requisição', () => {
    const contexto = criarContextoSimulado(undefined);
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });
});