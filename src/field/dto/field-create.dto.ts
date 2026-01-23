import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  IsEnum,
  IsArray,
} from 'class-validator';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';
import { FieldType } from '@prisma/client';

export class CreateFieldDto {
  @ApiProperty({
    example: 'Qual é o seu nome?',
    description: 'Texto da pergunta exibida ao usuário',
  })
  @IsString()
  @IsNotEmpty({ message: 'O label da pergunta é obrigatório' })
  label: string;

  @ApiProperty({
    enum: FieldType,
    example: FieldType.SHORT_TEXT,
    description: 'Tipo do campo do formulário',
  })
  @IsEnum(FieldType, {
    message: 'Tipo do campo inválido',
  })
  type: FieldType;
  

  @ApiPropertyOptional({
    example: 'Digite seu nome completo',
    description: 'Texto de ajuda exibido no campo',
  })
  @IsString()
  @IsOptional()
  placeholder?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Indica se o campo é obrigatório',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  required?: boolean = false;

  @ApiPropertyOptional({
    example: 0,
    description: 'Ordem do campo no formulário',
    minimum: 0,
    default: 0,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number = 0;

  @ApiProperty({
    example: ['Opção A', 'Opção B'],
    description:
      'Opções do campo quando o tipo for select, radio ou checkbox',
  })
  @IsArray()
  options: string[];
}
