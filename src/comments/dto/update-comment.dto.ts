import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCommentDto {
    @ApiProperty({
        description: 'O novo conteúdo textual do comentário (opcional).',
        example: 'Atualizando a resposta para incluir a referência.',
        required: false, // Indica ao Swagger que o campo é opcional
        type: String,
    })
    @IsString()
    @IsOptional()
    content?: string;
}