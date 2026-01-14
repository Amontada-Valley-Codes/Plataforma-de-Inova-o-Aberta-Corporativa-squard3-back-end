import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PocResponseDto } from './PocResponseDto.dto';

export enum statusPOC {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export class GetPocFilterDto {
  @ApiPropertyOptional({ enum: statusPOC, example: statusPOC.PENDING })
  @IsEnum(statusPOC)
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

export class PaginationMetaDto {
  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  lastPage: number;
}

export class PaginatedPocResponseDto {
  @ApiProperty({ type: [PocResponseDto] })
  data: PocResponseDto[];

  @ApiProperty()
  meta: PaginationMetaDto;
}