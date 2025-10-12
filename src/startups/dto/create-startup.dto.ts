import {
  IsString,
  IsEmail,
  IsNotEmpty,
  IsArray,
  IsUrl,
  IsEnum,
  Length,
} from 'class-validator';
import { MaturityStage } from '@prisma/client'; // Importe o enum do Prisma

export class CreateStartupDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  @IsString()
  contactEmail: string;

  @IsNotEmpty()
  @IsString()
  @Length(18, 18, { message: 'CNPJ must be 14 digits (with masks).' }) // Considerando o formato 'XX.XXX.XXX/XXXX-XX'
  cnpj: string;

  @IsNotEmpty()
  @IsString()
  areaOfExpertise: string;

  @IsNotEmpty()
  @IsString()
  problemsSolved: string;

  @IsNotEmpty()
  @IsString()
  technologies: string;

  @IsEnum(MaturityStage)
  @IsNotEmpty()
  maturityStage: MaturityStage;

  @IsNotEmpty()
  @IsString()
  location: string;

  @IsArray()
  @IsString({ each: true })
  founders: string[];

  @IsNotEmpty()
  @IsString()
  pitch: string; // URL para o pitch ou o texto do pitch

  @IsArray()
  @IsString({ each: true })
  links: string[];
}