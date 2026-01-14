import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { IsEmail, IsEnum, IsNotEmpty, IsString, Matches, MinLength, ValidateIf } from "class-validator";

export class RegisterUserDto {
    @ApiProperty({example: "Jefferson", description: "Nome do usuário"})
    @IsString()
    @IsNotEmpty({message: "o nome é obrigatorio"})
    name: string

    @ApiProperty({example: 'jefferson@gmail.com', description: 'Email de um usuário existente'})
    @IsEmail({}, {message: 'O email precisa ser válido'})
    @IsNotEmpty({message: 'o email e obrigatorio'})
    email: string
    
    @ApiProperty({ example: 'Senha@123', description: 'senha correta do usuário'})
    @IsString({message: 'A senha precisa ser textual'})
    @MinLength(8, { message: 'A nova senha deve ter no mínimo 8 caracteres.' })  
    @Matches(/^(?!.*\s).+$/, { message: 'A senha não deve conter espaços' })
    @Matches(/^(?=.*[A-Z]).+$/, { message: 'A senha deve conter uma letra maiúscula' })  
    @Matches(/^(?=.*\W).+$/, { message: 'A senha deve conter um caractere especial.' })
    @IsNotEmpty({message: 'A senha é obrigatória'})
    password: string

    @ValidateIf(o => o.role !== UserRole.ADMIN)
    @ApiProperty({example: "657483idhfb", description: "ID da corporação"})
    @IsString()
    @IsNotEmpty({message: "O ID da corporação é obrigatório"})
    corporationId: string

    @ApiProperty({example: UserRole.COLLABORATOR, description: "Cargo do usuário"})
    @IsEnum(UserRole)
    @IsNotEmpty({message: "O cargo do usuário é obrigatório"})
    role: UserRole
}