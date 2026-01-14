import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateStrategicObjectiveDto {
  @ApiProperty({
    description: 'Título do objetivo estratégico',
    example: 'Aumentar eficiência operacional',
    maxLength: 200,
  })
  @IsString()
  @MaxLength(200)
  title: string;
}
