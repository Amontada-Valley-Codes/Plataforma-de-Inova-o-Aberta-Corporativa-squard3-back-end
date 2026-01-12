import { validate } from 'class-validator';
import { UserRole } from '@prisma/client';
import { RegisterUserDto } from './register.dto';

describe('RegisterUserDto (validação real)', () => {

  it('deve ser válido com dados corretos (role COMMON)', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Jefferson';
    dto.email = 'jefferson@gmail.com';
    dto.password = 'Senha@123'; // letra maiúscula + caractere especial
    dto.corporationId = 'corp-123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve ser válido com dados corretos (role ADMIN, sem corporationId)', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'Admin User';
    dto.email = 'admin@gmail.com';
    dto.password = 'Admin@123';
    dto.role = UserRole.ADMIN;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve falhar se o nome estiver vazio', async () => {
    const dto = new RegisterUserDto();
    dto.name = '';
    dto.email = 'user@gmail.com';
    dto.password = 'Senha@123';
    dto.corporationId = 'corp-123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);
    expect(errors.some(e => e.property === 'name')).toBe(true);
  });

  it('deve falhar se o email for inválido', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'User';
    dto.email = 'email-invalido';
    dto.password = 'Senha@123';
    dto.corporationId = 'corp-123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);
    expect(errors.some(e => e.property === 'email')).toBe(true);
  });

  it('deve falhar se a senha não tiver letra maiúscula ou caractere especial', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'User';
    dto.email = 'user@gmail.com';
    dto.password = 'senha123'; // inválida
    dto.corporationId = 'corp-123';
    dto.role = UserRole.COMMON;

    const errors = await validate(dto);
    expect(errors.some(e => e.property === 'password')).toBe(true);
  });

  it('deve falhar se corporationId estiver ausente para role COMMON', async () => {
    const dto = new RegisterUserDto();
    dto.name = 'User';
    dto.email = 'user@gmail.com';
    dto.password = 'Senha@123';
    dto.role = UserRole.COMMON; // sem corporationId

    const errors = await validate(dto);
    expect(errors.some(e => e.property === 'corporationId')).toBe(true);
  });

});
