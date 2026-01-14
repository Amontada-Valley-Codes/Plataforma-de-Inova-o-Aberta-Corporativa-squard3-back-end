import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum statusPOC {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export class GetPocFilterDto {
  @ApiPropertyOptional({ enum: statusPOC, example: statusPOC.PENDING })
  @IsEnum(statusPOC)
  status?: statusPOC;
}