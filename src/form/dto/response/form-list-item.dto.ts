import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FunnelStage } from '@prisma/client';

export class FormListItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Pesquisa de Clima Organizacional' })
  title: string;

  @ApiProperty({ example: 'Formulário para medir satisfação interna', required: false, nullable: true })
  description: string | null;

  @ApiProperty({ example: '1.0.2' })
  version: string;

  @ApiProperty({ example: FunnelStage.PRE_SCREENING })
  stage: FunnelStage;

  @ApiProperty({ example: '25/05/2024', description: 'Data formatada em pt-BR' })
  createdAt: string;

  @ApiProperty({ example: 5, description: 'Quantidade de campos ativos no formulário' })
  fieldsCount: number;
}