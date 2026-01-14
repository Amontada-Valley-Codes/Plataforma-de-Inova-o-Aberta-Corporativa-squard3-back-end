import { ApiProperty } from '@nestjs/swagger';

export class StrategicObjectiveResponseDto {

  @ApiProperty({ example: 'd290f1ee-6c54-4b01-90e6-d701748f0851' })
  id: string;

  @ApiProperty({ example: 'Eficiência operacional' })
  title: string;

  @ApiProperty({
    example: '15/01/2026',
    description: 'Data de criação no formato brasileiro',
  })
  createdAt: string;
}
