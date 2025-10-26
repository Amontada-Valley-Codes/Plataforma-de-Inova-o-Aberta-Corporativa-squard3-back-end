import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class CreatePocDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsString()
  contactPerson: string;
  
  @IsNotEmpty()
  @IsUUID()
  challengeId: string;
}