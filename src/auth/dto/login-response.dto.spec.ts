import { LoginResponseDto } from './login-response.dto';

describe('LoginResponseDto (mockado)', () => {
  it('deve ter a propriedade access_token', () => {
    const dto = new LoginResponseDto();

    expect(dto).toHaveProperty('access_token');
  });

  it('deve aceitar atribuição de string em access_token', () => {
    const dto = new LoginResponseDto();
    dto.access_token = 'meu-token';

    expect(typeof dto.access_token).toBe('string');
    expect(dto.access_token).toBe('meu-token');
  });

  it('deve inicializar sem valor por padrão', () => {
    const dto = new LoginResponseDto();

    expect(dto.access_token).toBeUndefined();
  });
});
