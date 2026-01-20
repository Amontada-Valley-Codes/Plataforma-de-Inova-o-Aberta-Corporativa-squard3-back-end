import { ApiProperty } from '@nestjs/swagger';

class AnswerSummaryDto {
  @ApiProperty({ example: 'João da Silva' })
  value: string;

  @ApiProperty({ example: 'b8567339-74b8-4105-94cf-ba22d5f43274' })
  fieldId: string;

  @ApiProperty({ 
    example: { label: 'Qual é o seu nome?' } 
  })
  field: { label: string };
}

export class FormSubmissionsResponseDto {
  @ApiProperty({ example: '1a0094e2-ef72-463e-9bd0-ca037dd672a9' })
  id: string;

  @ApiProperty({ example: '2026-01-20T01:55:15.576Z' })
  createdAt: Date;

  @ApiProperty({ example: '6fe47d16-c8be-494b-8be7-cd84de12b9e4' })
  formId: string;

  @ApiProperty({ type: [AnswerSummaryDto] })
  answers: AnswerSummaryDto[];
}