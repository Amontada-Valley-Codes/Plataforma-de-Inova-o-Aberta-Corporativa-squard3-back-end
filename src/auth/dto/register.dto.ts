import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { IsEmail, IsEnum, IsNotEmpty, IsString, ValidateIf } from "class-validator";

export class RegisterUserDto {
    @ApiProperty({example: "Jefferson", description: "Nome do usuário"})
    @IsString()
    @IsNotEmpty({message: "o nome é obrigatorio"})
    nome: string

    @ApiProperty({example: 'jefferson@gmail.com', description: 'Email de um usuário existente'})
    @IsEmail({}, {message: 'O email precisa ser válido'})
    @IsNotEmpty({message: 'o email e obrigatorio'})
    email: string
    
    @ApiProperty({ example: 'senha123', description: 'senha correta do usuário'})
    @IsString({message: 'A senha precisa ser textual'})
    @IsNotEmpty({message: 'A senha é obrigatória'})
    password: string

    @ValidateIf(o => o.role !== Role.ADMIN)
    @ApiProperty({example: "657483idhfb", description: "ID da corporação"})
    @IsString()
    @IsNotEmpty({message: "O ID da corporação é obrigatório"})
    corporacaoId: string

    @ApiProperty({example: Role.COMUM, description: "Cargo do usuário"})
    @IsEnum(Role)
    @IsNotEmpty({message: "O cargo do usuário é obrigatório"})
    role: Role
}
