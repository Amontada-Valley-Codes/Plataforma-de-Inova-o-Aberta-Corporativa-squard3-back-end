import { StartupStatus } from '@prisma/client';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Length, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger'; 

export class UpdateStartupStatusDto {
  @ApiProperty({
    description: 'O novo status da startup.',
    enum: StartupStatus,
    example: StartupStatus.APPROVED,
  })
  @IsEnum(StartupStatus)
  @IsNotEmpty()
  status: StartupStatus;

  @ApiProperty({
    description: 'A razão para a mudança de status. **Obrigatória** se o status for REJECTED ou DISABLED.',
    example: 'O projeto não atende aos critérios de inovação exigidos para aprovação.',
    required: false,
    minLength: 10,
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(10, 500)
  @ValidateIf(o => o.status === StartupStatus.REJECTED || o.status === StartupStatus.DISABLED)
  @IsNotEmpty({ message: 'A razão é obrigatória para status REJECTED ou DISABLED.' })
  reason?: string;
}