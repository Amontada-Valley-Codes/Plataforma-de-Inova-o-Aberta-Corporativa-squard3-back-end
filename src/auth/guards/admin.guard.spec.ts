import { ExecutionContext } from '@nestjs/common';
import { UserGuard } from './admin.guard';

describe('UserGuard', () => {
  let guard: UserGuard;

  beforeEach(() => {
    guard = new UserGuard();
  });

  function criarContextoFalso(roleDoUsuario?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          admin: roleDoUsuario ? { role: roleDoUsuario } : undefined,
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

  it('deve permitir acesso se o usuário for ADMIN', () => {
    const contexto = criarContextoFalso('ADMIN');
    expect(guard.canActivate(contexto)).toBe(true);
  });

  it('deve negar acesso se o usuário não for ADMIN', () => {
    const contexto = criarContextoFalso('USER');
    expect(guard.canActivate(contexto)).toBe(false);
  });

  it('deve negar acesso se não houver usuário na requisição', () => {
    const contexto = criarContextoFalso(undefined);
    expect(guard.canActivate(contexto)).toBe(false);
  });
});