import { CommonGuard } from './common.guard';
import { ExecutionContext } from '@nestjs/common';

describe('CommonGuard', () => {
  let guard: CommonGuard;

  beforeEach(() => {
    guard = new CommonGuard();
  });

  // Função para criar um ExecutionContext simulado
  function criarContextoSimulado(role: string | null): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user: role ? { role } : undefined, // se role for null, simula usuário ausente
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it('deve permitir acesso se o usuário tiver o role COMMON', () => {
    const contexto = criarContextoSimulado('COMMON');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(true);
  });

  it('deve negar acesso se o usuário não tiver o role COMMON', () => {
    const contexto = criarContextoSimulado('ADMIN');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });

  it('deve negar acesso se o usuário não estiver presente', () => {
    const contexto = criarContextoSimulado(null);
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });
});
