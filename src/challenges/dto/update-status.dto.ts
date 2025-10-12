import { FunnelStage } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

// Extrai APENAS os valores do ENUM e remove possíveis duplicações (para o Swagger)
const FUNIL_VALUES = Object.values(FunnelStage).filter(v => typeof v === 'string');

export class UpdateStatusDto {
  @IsEnum(FunnelStage, {
    message: 'O campo status deve ser um valor válido do FunnelStage (GENERATION, PRE_SCREENING, etc.)',
  })
  @ApiProperty({
    enum: FUNIL_VALUES,
    description: 'Novo status do FunnelStage para o challenge.',
    example: FunnelStage.PRE_SCREENING
  })
  status: FunnelStage;
}