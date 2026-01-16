import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateFormDto {
  @ApiProperty({
    example: 'Cadastro de Usuário',
    description: 'Título do formulário',
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({
    example: 'Formulário para cadastro inicial de usuários',
    description: 'Descrição opcional do formulário',
  })
  @IsString()
  description?: string;

  @ApiProperty({
      example: '1.0',
      description: 'versão',
    })
   @IsString()
   @IsNotEmpty({ message: 'a versão é obrigatória' })
   version: string;
}
