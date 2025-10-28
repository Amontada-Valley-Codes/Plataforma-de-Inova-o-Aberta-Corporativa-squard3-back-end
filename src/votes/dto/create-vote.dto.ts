import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsUUID } from "class-validator";

export class CreateVoteDto {
    @ApiProperty({
        description: 'ID do comentário  em que o usuário está votando',
        example: 'b3e1a5b2-3f4d-4e65-bd87-3f74b12f26c1',
    })
    @IsUUID()
    @IsString()
    commentId: string
}
