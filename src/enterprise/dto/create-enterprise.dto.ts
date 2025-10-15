import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { IsNotEmpty, IsString, IsOptional, IsUrl } from 'class-validator';

export class CreateEnterpriseDto {
  @ApiProperty({
    description: 'O número de registro fiscal (CNPJ/NIF) da empresa. Deve ser único.',
    example: '12.345.678/0001-90',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  cnpj: string;

  @ApiProperty({
    description: 'O nome legal completo da empresa.',
    example: 'Inovação Digital Ltda.',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  legalName: string;

  @ApiProperty({
    description: 'O nome comercial ou fantasia da empresa.',
    required: false,
    example: 'ID Tech Solutions',
  })
  @IsOptional()
  @IsString()
  @Expose()
  tradingName?: string;

  @ApiProperty({
    description: 'A data de fundação da empresa',
    example: '2022-04-07',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  @Transform(({ value }) => {
    if (!value) return null

    const date = new Date(value)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  })
  foundationDate?: string

  @ApiProperty({ example: "http://luarDoSertao.com/logo.png", description: "logo do lugar" })
  @IsString({ message: "O link da logo deve ser uma string" })
  @IsUrl({}, { message: "A logo deve ser uma  url" })
  @Expose()
  logo: string


  @ApiProperty({
    description: 'Rua, número e complemento da sede principal.',
    example: 'Av. Paulista, 1000, 15º andar, São Paulo - SP',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  mainAddress: string;

  @ApiProperty({
    description: 'Setor de atuação (Ex: Tecnologia, Finanças).',
    example: 'Tecnologia da Informação',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  sector: string;

  @ApiProperty({
    description: 'Porte da empresa (Ex: Pequena, Grande).',
    example: 'Grande',
  })
  @IsNotEmpty()
  @IsString()
  @Expose()
  size: string;

  @ApiProperty({
    description: 'Telefone principal da empresa.',
    required: false,
    example: '(11) 5555-1234',
  })
  @IsOptional()
  @IsString()
  @Expose()
  mainPhone?: string;

  @ApiProperty({
    description: 'Email de contato geral da empresa.',
    required: false,
    example: 'contato@idtech.com.br',
  })
  @IsOptional()
  @IsString()
  @Expose()
  generalEmail?: string;

  @ApiProperty({
    description: 'URL do website da empresa.',
    required: false,
    example: 'https://www.idtech.com.br',
  })
  @IsOptional()
  @IsString()
  @Expose()
  website?: string;
}