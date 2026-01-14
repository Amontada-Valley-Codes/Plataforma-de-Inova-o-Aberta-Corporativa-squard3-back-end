import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { IsEmail, IsEnum, IsNotEmpty, IsString} from "class-validator";

export class CreateUserInviteDto {
    @ApiProperty({example: "jonatas@gmail.com", description: "Email do usuário"})
    @IsEmail()
    @IsNotEmpty({message: "O email é obrigatório"})
    email: string
    
    @ApiProperty({example: UserRole.COLLABORATOR, description: "Cargo do usuário", enum: UserRole})
    @IsEnum(UserRole)
    @IsNotEmpty({message: "o cargo é obrigatório"})
    role: UserRole
}