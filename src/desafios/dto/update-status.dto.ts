import { Funil } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

// Extrai APENAS os valores do ENUM e remove possíveis duplicações (para o Swagger)
const FUNIL_VALUES = Object.values(Funil).filter(v => typeof v === 'string');

export class UpdateStatusDto {
  @IsEnum(Funil, {
    message: 'O campo status deve ser um valor válido do Funil (GERACAO, PRE_TRIAGEM, etc.)',
  })
  @ApiProperty({
    enum: FUNIL_VALUES,
    description: 'Novo status do Funil para o desafio.',
    example: Funil.PRE_TRIAGEM
  })
  status: Funil;
}