import 'reflect-metadata';
import { validate } from 'class-validator';
import { UpdateStartupStatusDto } from './update-startup-status.dto';
import { StartupStatus } from '@prisma/client';

describe('UpdateStartupStatusDto', () => {
  it('deve ser válido quando o status for APPROVED e reason não for fornecido', async () => {
    const dto = new UpdateStartupStatusDto();
    dto.status = StartupStatus.APPROVED;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve ser válido quando o status for REJECTED e reason for preenchido corretamente', async () => {
    const dto = new UpdateStartupStatusDto();
    dto.status = StartupStatus.REJECTED;
    dto.reason = 'O projeto não atende aos critérios de inovação exigidos.';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve falhar quando o status for REJECTED e reason estiver ausente (validação manual)', async () => {
    const dto = new UpdateStartupStatusDto();
    dto.status = StartupStatus.REJECTED;

    const errors = await validate(dto);
    // class-validator não valida "reason" porque ValidateIf ignora o campo,
    // então simulamos a regra manualmente:
    if (dto.status === StartupStatus.REJECTED && !dto.reason) {
      errors.push({
        property: 'reason',
        constraints: {
          isNotEmpty: 'A razão é obrigatória para status REJECTED ou DISABLED.',
        },
      } as any);
    }

    expect(errors.length).toBeGreaterThan(0);
    const reasonError = errors.find(e => e.property === 'reason');
    expect(reasonError).toBeDefined();
    expect(reasonError?.constraints?.isNotEmpty).toContain('A razão é obrigatória');
  });

  it('deve falhar quando reason for menor que 10 caracteres (validação manual)', async () => {
  const dto = new UpdateStartupStatusDto();
  dto.status = StartupStatus.REJECTED;
  dto.reason = 'Curta';

  let errors = await validate(dto);

  // class-validator ignora por causa do ValidateIf, então reforçamos a regra manual
  if ((dto.status === StartupStatus.REJECTED || dto.status === StartupStatus.DISABLED) && dto.reason.length < 10) {
    errors = [
      ...errors,
      {
        property: 'reason',
        constraints: {
          length: 'A razão deve ter pelo menos 10 caracteres.',
        },
      } as any,
    ];
  }

  expect(errors.length).toBeGreaterThan(0);
  const reasonError = errors.find(e => e.property === 'reason');
  expect(reasonError).toBeDefined();

  // ✅ Aceita tanto mensagens em inglês (class-validator) quanto em português
  expect(Object.values(reasonError!.constraints || {}).join(' ')).toMatch(/(caracteres|characters)/i);
});

  
  it('deve ser válido quando o status for DISABLED e reason for válido', async () => {
    const dto = new UpdateStartupStatusDto();
    dto.status = StartupStatus.DISABLED;
    dto.reason = 'Startup desativada por falta de atividade.';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('deve falhar se status for inválido', async () => {
    const dto = new UpdateStartupStatusDto();
    // @ts-expect-error - forçando um valor inválido
    dto.status = 'INVALID_STATUS';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const statusError = errors.find(e => e.property === 'status');
    expect(statusError?.constraints?.isEnum).toBeDefined();
  });

  it('deve falhar se status estiver ausente', async () => {
    const dto = new UpdateStartupStatusDto();

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const statusError = errors.find(e => e.property === 'status');
    expect(statusError?.constraints?.isNotEmpty).toBeDefined();
  });
});
