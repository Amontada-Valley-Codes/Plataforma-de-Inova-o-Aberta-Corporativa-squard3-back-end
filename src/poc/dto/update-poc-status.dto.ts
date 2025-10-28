import { ApiProperty } from "@nestjs/swagger";
import { statusPOC } from "@prisma/client";
import { IsEnum } from "class-validator";

export class UpdatePocStatusDto {
  @ApiProperty({
    description: 'O novo status do Proof of Concept (PoC).',
    enum: statusPOC,
    example: statusPOC.ACCEPTED,
  })
  @IsEnum(statusPOC, { message: 'O status deve ser um valor válido: PENDING, ACCEPTED ou REJECTED' })
  status: statusPOC;
}