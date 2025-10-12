import { FunnelStage } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class PaginatedQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'O limite deve ser um número inteiro.' })
  @ApiProperty({ name: 'limit', required: false, type: Number, description: 'Número de challenges a retornar.' })
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @ApiProperty({ name: 'offset', required: false, type: Number, description: 'Deslocamento (offset) para paginação.' })
  offset?: number;

  @IsOptional()
  @IsEnum(FunnelStage, {
    message: 'O campo status deve ser um valor válido do FunnelStage.',
  })
  // Usamos ApiProperty em vez de ApiQuery quando o DTO é usado como @Query()
  @ApiProperty({ name: 'status', required: false, enum: FunnelStage, description: 'Filtra pelo status específico do funil.' })
  status?: FunnelStage;
}


export class UpdateStatusDto {
  @IsEnum(FunnelStage, {
    message: 'O campo status deve ser um valor válido do FunnelStage (GENERATION, PRE_SCREENING, etc.)',
  })
  status: FunnelStage;
}