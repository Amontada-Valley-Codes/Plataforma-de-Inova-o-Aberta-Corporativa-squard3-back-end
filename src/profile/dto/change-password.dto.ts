import { IsString, MinLength, IsNotEmpty, Matches } from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: 'A senha atual deve ser uma string.' })
  @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
  currentPassword: string;

  @IsString({ message: 'A nova senha deve ser uma string.' })
  @MinLength(8, { message: 'A nova senha deve ter no mínimo 8 caracteres.' })
  @Matches(/^(?!.*\s).+$/, { message: 'A senha não deve conter espaços' })
  @Matches(/^(?=.*[A-Z]).+$/, { message: 'A senha deve conter uma letra maiúscula' })  
  @Matches(/^(?=.*\W).+$/, { message: 'A senha deve conter um caractere especial.' })
  newPassword: string;

  @IsString({ message: 'A confirmação da senha deve ser uma string.' })
  @IsNotEmpty({ message: 'A confirmação da senha é obrigatória.' })
  confirmNewPassword: string;
}