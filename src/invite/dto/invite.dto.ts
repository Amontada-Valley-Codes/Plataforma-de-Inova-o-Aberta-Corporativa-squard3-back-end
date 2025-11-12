import { ApiProperty } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { IsEmail, IsEnum, IsNotEmpty, IsString} from "class-validator";

export class CreateUserInviteByEmailDto {
    @ApiProperty({example: "jonatas@gmail.com", description: "Email do usuário"})
    @IsEmail()
    @IsNotEmpty({message: "O email é obrigatório"})
    email: string
    
    @ApiProperty({example: UserRole.COMMON, description: "Cargo do usuário", enum: UserRole})
    @IsEnum(UserRole)
    @IsNotEmpty({message: "o cargo é obrigatório"})
    role: UserRole
}
export class CreateUserInviteByWhatsappDto {    
    @ApiProperty({example: UserRole.COMMON, description: "Cargo do usuário", enum: UserRole})
    @IsEnum(UserRole)
    @IsNotEmpty({message: "o cargo é obrigatório"})
    role: UserRole
}
