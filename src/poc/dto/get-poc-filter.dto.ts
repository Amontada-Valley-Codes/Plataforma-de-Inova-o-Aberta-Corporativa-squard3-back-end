import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { statusPOC } from '@prisma/client';



export class GetPocFilterDto {
  @ApiPropertyOptional({
    description: 'Status do POC para filtragem',
    enum: statusPOC, 
    example: statusPOC.PENDING
  })
  @IsEnum(statusPOC)
  @IsOptional()
  status?: statusPOC;

  @ApiPropertyOptional({ 
    description: 'Número da página', 
    default: 1, 
    minimum: 1 
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ 
    description: 'Quantidade de itens por página', 
    default: 10, 
    minimum: 1 
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit: number = 10;
}