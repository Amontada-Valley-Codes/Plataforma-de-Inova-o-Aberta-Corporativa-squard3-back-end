import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { IsEmail, IsEnum, IsNotEmpty, IsString} from "class-validator";

export class CreateUserInviteDto {
    @ApiProperty({example: "jonatas@gmail.com", description: "Email do usuário"})
    @IsEmail()
    @IsNotEmpty({message: "O email é obrigatório"})
    email: string
    
    @ApiProperty({example: Role.COMUM, description: "Cargo do usuário"})
    @IsEnum(Role)
    @IsNotEmpty({message: "o cargo é obrigatório"})
    role: Role
}