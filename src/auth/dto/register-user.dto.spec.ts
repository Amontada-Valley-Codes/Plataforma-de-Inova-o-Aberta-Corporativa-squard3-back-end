import { validate } from 'class-validator';
import { Role } from '@prisma/client';
import { RegisterUserDto } from './register.dto';

describe('RegisterUserDto (validação real)', () => {
  it('deve ser válido com dados corretos', async () => {
    const dto = new RegisterUserDto();
    dto.nome = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.corporacaoId = 'corp123';
    dto.role = Role.COMUM;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('deve falhar se email for inválido', async () => {
    const dto = new RegisterUserDto();
    dto.nome = 'Jefferson';
    dto.email = 'email-invalido';
    dto.password = 'senha123';
    dto.corporacaoId = 'corp123';
    dto.role = Role.COMUM;

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isEmail');
  });

  it('não deve exigir corporacaoId se role for ADMIN', async () => {
    const dto = new RegisterUserDto();
    dto.nome = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.role = Role.ADMIN;

    const errors = await validate(dto);

    expect(errors.find(e => e.property === 'corporacaoId')).toBeUndefined();
  });

  it('deve exigir corporacaoId se role for COMUM', async () => {
    const dto = new RegisterUserDto();
    dto.nome = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.role = Role.COMUM;

    const errors = await validate(dto);

    expect(errors.find(e => e.property === 'corporacaoId')).toBeDefined();
  });
})

describe('RegisterUserDto (mockado)', () => {
  it('deve ter todas as propriedades definidas', () => {
    const dto = new RegisterUserDto();

    expect(dto).toHaveProperty('nome');
    expect(dto).toHaveProperty('email');
    expect(dto).toHaveProperty('password');
    expect(dto).toHaveProperty('corporacaoId');
    expect(dto).toHaveProperty('role');
  });

  it('deve permitir atribuição de valores', () => {
    const dto = new RegisterUserDto();
    dto.nome = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.corporacaoId = 'corp123';
    dto.role = Role.GESTOR;

    expect(dto.nome).toBe('Jefferson');
    expect(dto.role).toBe(Role.GESTOR);
  });

  it('deve iniciar propriedades como undefined', () => {
    const dto = new RegisterUserDto();
    expect(dto.nome).toBeUndefined();
    expect(dto.role).toBeUndefined();
  });
});
