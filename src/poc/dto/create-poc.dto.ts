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
  @IsString()
  filePath: string;

  @IsNotEmpty()
  @IsUUID()
  challengeId: string;

  @IsNotEmpty()
  @IsUUID()
  startupId: string;

  @IsNotEmpty()
  @IsUUID()
  createdById: string; 
}