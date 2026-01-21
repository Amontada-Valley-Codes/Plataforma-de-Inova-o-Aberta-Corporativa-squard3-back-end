
import { ApiProperty } from '@nestjs/swagger'; 
import { MaturityStage } from '@prisma/client';
import { IsArray, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, IsUrl, Length } from 'class-validator';

export class CreateStartupDto {
  @ApiProperty({
    description: 'Nome comercial da Startup.',
    example: 'Tech Inovadora S.A.',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'E-mail de contato principal da Startup.',
    example: 'contato@techinovadora.com',
  })
  @IsEmail()
  @IsString()
  contactEmail: string;

  @ApiProperty({
    description: 'Telefone de contato principal da Startup.',
    example: '(88)9 9999-9999',
  })
  @IsString()
  contactPhone: string;

  @ApiProperty({
    description: 'CNPJ da Startup no formato XX.XXX.XXX/XXXX-XX.',
    example: '00.000.000/0001-00',
    maxLength: 18,
  })
  @IsNotEmpty()
  @IsString()
  @Length(18, 18, { message: 'CNPJ deve ter 14 dígitos (com máscaras).' })
  cnpj: string;

  @ApiProperty({
    description: 'Área de especialização ou setor de atuação da Startup (ex: SaaS, FinTech, EdTech).',
    example: 'Inteligência Artificial em Logística',
  })
  @IsNotEmpty()
  @IsString()
  areaOfExpertise: string;

  @ApiProperty({
    description: 'Descrição dos problemas de mercado que a Startup se propõe a resolver.',
    example: 'Otimização de rotas e redução de custos com IA.',
  })
  @IsNotEmpty()
  @IsString()
  problemsSolved: string;

  @ApiProperty({
    description: 'Principais tecnologias utilizadas pela Startup (ex: Node.js, React, Blockchain).',
    example: 'Python, AWS, Machine Learning',
  })
  @IsNotEmpty()
  @IsString()
  technologies: string;

  @ApiProperty({
    description: 'Estágio de maturidade atual da Startup.',
    enum: MaturityStage, // Swagger usa o enum para criar um dropdown
    example: MaturityStage.OPERATION,
  })
  @IsEnum(MaturityStage)
  @IsNotEmpty()
  maturityStage: MaturityStage;

  @ApiProperty({
    description: 'Localização principal ou sede da Startup (ex: São Paulo - SP).',
    example: 'Rio de Janeiro - RJ',
  })
  @IsNotEmpty()
  @IsString()
  location: string;

  @ApiProperty({
    description: 'Lista com os nomes completos dos fundadores.',
    type: [String], // Necessário para indicar que é um array de strings
    example: ['João Silva', 'Maria Souza'],
  })
  @IsArray()
  @IsString({ each: true })
  founders: string[];

  @ApiProperty({
    description: 'Texto de apresentação da ideia (pitch).',
    example: 'Somos uma plataforma que revoluciona o monitoramento de ativos...',
  })
  @IsNotEmpty()
  @IsString()
  pitch: string;

  @ApiProperty({
    description: 'Lista de URLs de links relevantes (site, redes sociais, deck).',
    type: [String],
    example: ['https://www.startup.com', 'https://linkedin.com/startup'],
  })
  @IsArray()
  @IsString({ each: true })
  links: string[];

  @ApiProperty({ example: "http://luarDoSertao.com/logo.png", description: "logo do lugar" })
  @IsString({ message: "O link da logo deve ser uma string" })
  @IsUrl({}, { message: "A logo deve ser uma  url" })
  @IsOptional()
  logo?: string

}