import { ApiProperty } from '@nestjs/swagger';
import { FieldType } from '@prisma/client';

// 1. O Field resumido que vem dentro da resposta
class FieldSummaryDto {
  @ApiProperty({ example: 'Qual é o seu nome?' })
  label: string;

  @ApiProperty({ enum: FieldType, example: 'SHORT_TEXT' })
  type: FieldType;
}

// 2. A resposta individual para cada campo
class AnswerResponseDto {
  @ApiProperty({ example: 'bbee4766-1aa6-41ae-adf7-90dc089d4272' })
  id: string;

  @ApiProperty({ example: 'João da Silva', description: 'O valor que o usuário preencheu' })
  value: string;

  @ApiProperty({ example: 'b8567339-74b8-4105-94cf-ba22d5f43274' })
  fieldId: string;

  @ApiProperty({ type: FieldSummaryDto })
  field: FieldSummaryDto;
}

// 3. O DTO principal da Submissão
export class SubmissionDetailResponseDto {
  @ApiProperty({ example: '1a0094e2-ef72-463e-9bd0-ca037dd672a9' })
  id: string;

  @ApiProperty({ example: '2026-01-20T01:55:15.576Z' })
  createdAt: Date;

  @ApiProperty({ example: '6fe47d16-c8be-494b-8be7-cd84de12b9e4' })
  formId: string;

  @ApiProperty({ example: { title: 'Cadastro de Usuário' } })
  form: { title: string };

  @ApiProperty({ type: [AnswerResponseDto] })
  answers: AnswerResponseDto[];
}