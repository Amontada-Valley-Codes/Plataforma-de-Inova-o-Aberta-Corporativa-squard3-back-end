import { IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger"; // Importar do pacote do Swagger

export class CreateCommentDto {
    @ApiProperty({
        description: 'O conteúdo textual do comentário.',
        example: 'Excelente explicação, me ajudou a finalizar o desafio!',
        type: String,
    })
    @IsString()
    @IsNotEmpty()
    content: string

    @ApiProperty({
        description: 'O ID único do desafio ao qual o comentário pertence.',
        example: 'a1b2c3d4e5f6g7h8i9j0k1l2',
        type: String,
    })
    @IsString()
    @IsNotEmpty()
    challengeId: string
}