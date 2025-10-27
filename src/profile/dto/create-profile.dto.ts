import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsNotEmpty, IsString } from "class-validator"

export class CreateProfileDto {
    @ApiProperty({ example: "Jefferson", description: "Nome do usuário" })
    @IsString()
    @IsNotEmpty({ message: "o nome é obrigatorio" })
    name: string

    @ApiProperty({ example: 'jefferson@gmail.com', description: 'Email de um usuário existente' })
    @IsEmail({}, { message: 'O email precisa ser válido' })
    @IsNotEmpty({ message: 'o email e obrigatorio' })
    email: string
}