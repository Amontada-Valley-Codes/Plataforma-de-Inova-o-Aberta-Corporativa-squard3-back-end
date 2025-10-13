import { validate } from 'class-validator';
import { UserRole } from '@prisma/client';
import { RegisterUserDto } from './register.dto';

describe('RegisterUserDto (validação real)', () => {
  it('deve ser válido com dados corretos', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.corporationId = 'corp123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('deve falhar se email for inválido', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'email-invalido';
    dto.password = 'senha123';
    dto.corporationId = 'corp123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isEmail');
  });

  it('não deve exigir.corporationId se role for ADMIN', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.role = UserRole.ADMIN;

    const errors = await validate(dto);

    expect(errors.find(e => e.property === 'corporationId')).toBeUndefined();
  });

  it('deve exigir corporationId se role for COMMON', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);

    expect(errors.find(e => e.property === 'corporationId')).toBeDefined();
  });
})

describe('RegisterUserDto (mockado)', () => {
  it('deve ter todas as propriedades definidas', () => {
    const dto = new RegisterUserDto();

    expect(dto).toHaveProperty('name');
    expect(dto).toHaveProperty('email');
    expect(dto).toHaveProperty('password');
    expect(dto).toHaveProperty('corporationId');
    expect(dto).toHaveProperty('role');
  });

  it('deve permitir atribuição de valores', () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'senha123';
    dto.corporationId = 'corp123';
    dto.role = UserRole.MANAGER;

    expect(dto.name).toBe('Jefferson');
    expect(dto.role).toBe(UserRole.MANAGER);
  });

  it('deve iniciar propriedades como undefined', () => {
    const dto = new RegisterUserDto();
    expect(dto.name).toBeUndefined();
    expect(dto.role).toBeUndefined();
  });
});
