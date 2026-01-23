import { IsString, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AnswerDto {
  @ApiProperty({
    example: 'uuid-do-campo',
    description: 'ID do campo (pergunta) do formulário',
  })
  @IsString()
  @IsNotEmpty()
  fieldId: string;

  @ApiProperty({
    example: 'João da Silva',
    description: 'Valor preenchido pelo usuário',
  })
  @IsString()
  @IsNotEmpty({ message: 'O valor da resposta não pode estar vazio' })
  value: string;

  @ApiProperty({
    example: 'uuid-do-desafio',
    description: 'ID do desafio',
  })
  @IsString()
  @IsNotEmpty()
  challengeId: string;
}

export class CreateSubmissionDto {
  @ApiProperty({
    example: 'uuid-do-formulario',
    description: 'ID do formulário que está sendo respondido',
  })
  @IsString()
  @IsNotEmpty()
  formId: string;

  @ApiProperty({
    example: 'uuid-do-desafio',
    description: 'ID do desafio',
  })
  @IsString()
  @IsNotEmpty()
  challengeId: string;

  @ApiProperty({
    type: [AnswerDto],
    description: 'Lista de respostas do formulário',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}