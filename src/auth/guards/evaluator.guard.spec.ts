import { ExecutionContext } from '@nestjs/common';
import { EvaluatorGuard } from './evaluator.guard';

describe('EvaluatorGuard', () => {
  let guard: EvaluatorGuard;

  beforeEach(() => {
    guard = new EvaluatorGuard();
  });

  function criarContextoSimulado(roleUser?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user: roleUser ? { role: roleUser } : undefined, // 🔥 Corrigido aqui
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

  it('deve permitir acesso se o usuário tiver role EVALUATOR', () => {
    const contexto = criarContextoSimulado('EVALUATOR');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(true);
  });

  it('deve negar acesso se o usuário tiver outro role', () => {
    const contexto = criarContextoSimulado('ADMIN');
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });

  it('deve negar acesso se o usuário não estiver presente na requisição', () => {
    const contexto = criarContextoSimulado(undefined);
    const resultado = guard.canActivate(contexto);
    expect(resultado).toBe(false);
  });
});
