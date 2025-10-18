import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { Expose, Transform, Type } from "class-transformer";

class userResponseDto {
    @ApiProperty()
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    name: string;

    @ApiProperty({enum:UserRole})
    @Expose()
    role: UserRole;
}

export class CommentResponseDto {
    @ApiProperty()
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    content: string;

    @ApiProperty({
        description: 'Data de início (formato ISO ou yyyy-MM-dd)',
        example: '2026-03-01',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    createdAt: string;

    @ApiProperty()
    @Expose()
    userId: string;

    @ApiProperty()
    @Expose()
    challengeId: string;

    @ApiProperty({ type: userResponseDto }) // Informa ao Swagger a estrutura
    @Type(() => userResponseDto)            // Essencial: Diz ao class-transformer para usar o DTO
    @Expose()
    user: userResponseDto

}
