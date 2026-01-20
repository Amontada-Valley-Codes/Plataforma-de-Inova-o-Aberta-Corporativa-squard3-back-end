import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FieldType } from '@prisma/client';

export class FormFieldDto {
  @ApiProperty({ example: 'b8567339-74b8-4105-94cf-ba22d5f43274' })
  id: string;

  @ApiProperty({ example: 'Qual é o seu nome?' })
  label: string;

  @ApiProperty({ enum: FieldType, example: 'SHORT_TEXT' })
  type: FieldType;

  @ApiPropertyOptional({ example: 'Digite seu nome completo' })
  placeholder: string | null;

  @ApiProperty({ example: true })
  required: boolean;

  @ApiProperty({ example: 0 })
  order: number;

  @ApiProperty({ 
    type: [String], 
    example: ['Opção A', 'Opção B'],
    description: 'Lista de opções. Se vazio, retorna []' 
  })
  options: string[];

}

export class FormWithFieldsDto {
  @ApiProperty({ example: '6fe47d16-c8be-494b-8be7-cd84de12b9e4' })
  id: string;

  @ApiProperty({ example: 'Cadastro de Usuário' })
  title: string;

  @ApiPropertyOptional({ example: 'Formulário para cadastro inicial' })
  description: string | null;

  @ApiProperty({ example: '1.0' })
  version: string;

  @ApiProperty({ example: '20/01/2026' }) // Se você usar o seu formatDateBR
  createdAt: string;

  @ApiProperty({ type: [FormFieldDto] })
  fields: FormFieldDto[];
}