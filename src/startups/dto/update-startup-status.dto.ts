import { StartupStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Length, ValidateIf } from 'class-validator';

export class UpdateStartupStatusDto {
  @IsEnum(StartupStatus)
  @IsNotEmpty()
  status: StartupStatus;

  @IsOptional()
  @IsString()
  @Length(10, 500)
  @ValidateIf(o => o.status === StartupStatus.REJECTED || o.status === StartupStatus.DISABLED)
  @IsNotEmpty({ message: 'A razão é obrigatória para status REJECTED ou DISABLED.' })
  reason?: string;
}