import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsArray, ValidateNested } from 'class-validator';

export class CreateEmpresasDto {
  // --- IDENTIFICAÇÃO E REGISTRO ---

  @ApiProperty({
    description: 'O número de registro fiscal (CNPJ/NIF) da empresa. Deve ser único.',
    example: '12.345.678/0001-90',
  })
  @IsNotEmpty()
  @IsString()
  cnpj: string;

  @ApiProperty({ description: 'O nome legal completo da empresa.' })
  @IsNotEmpty()
  @IsString()
  nomeLegal: string;

  @ApiProperty({ description: 'O nome comercial ou fantasia da empresa.', required: false })
  @IsOptional()
  @IsString()
  nomeFantasia?: string;

  // --- LOCALIZAÇÃO ---

  @ApiProperty({ description: 'Rua, número e complemento da sede principal.' })
  @IsNotEmpty()
  @IsString()
  enderecoPrincipal: string;

  // --- CLASSIFICAÇÃO ---

  @ApiProperty({ description: 'Setor de atuação (Ex: Tecnologia, Finanças).' })
  @IsNotEmpty()
  @IsString()
  setor: string;
  
  @ApiProperty({ description: 'Porte da empresa (Ex: Pequena, Grande).' })
  @IsNotEmpty()
  @IsString()
  porte: string;

  // --- CONTATO E RELACIONAMENTOS (Opcionais) ---

  @ApiProperty({ description: 'Telefone principal da empresa.', required: false })
  @IsOptional()
  @IsString()
  telefonePrincipal?: string;

  @ApiProperty({ description: 'Email de contato geral da empresa.', required: false })
  @IsOptional()
  @IsString()
  emailGeral?: string;
  
  @ApiProperty({ description: 'URL do website da empresa.', required: false })
  @IsOptional()
  @IsString()
  website?: string;
}