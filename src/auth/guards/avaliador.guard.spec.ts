import { ExecutionContext } from '@nestjs/common';
import { UserGuard } from './avaliador.guard';


describe('UserGuard', () => {
  let guard: UserGuard;

  beforeEach(() => {
    guard = new UserGuard();
  });

  function criarContextoSimulado(roleDoUsuario?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          avaliador: roleDoUsuario ? { role: roleDoUsuario } : undefined,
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

  it('deve permitir acesso se o avaliador tiver role AVALIADOR', () => {
    const contexto = criarContextoSimulado('AVALIADOR');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(true);
  });

  it('deve negar acesso se o avaliador tiver outro role', () => {
    const contexto = criarContextoSimulado('ADMIN');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });

  it('deve negar acesso se o avaliador não estiver presente na requisição', () => {
    const contexto = criarContextoSimulado(undefined);
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });
});
