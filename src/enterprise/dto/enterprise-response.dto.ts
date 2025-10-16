import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class EnterpriseResponseDto {
    @ApiProperty({ description: 'ID da empresa' })
    @Expose()
    id: string;

    @ApiProperty({
        description: 'O número de registro fiscal (CNPJ/NIF) da empresa.',
        example: '12.345.678/0001-90',
    })
    @Expose()
    cnpj: string;

    @ApiProperty({
        description: 'O nome legal completo da empresa.',
        example: 'Inovação Digital Ltda.',
    })
    @Expose()
    legalName: string;

    @ApiProperty({
        description: 'O nome comercial ou fantasia da empresa.',
        example: 'ID Tech Solutions',
        required: false,
    })
    @Expose()
    tradingName?: string;

    @ApiProperty({
        description: 'A data de fundação da empresa (YYYY-MM-DD)',
        example: '2022-04-07',
    })
    @Expose()
    @Transform(({ value }) => {
        if (!value) return null

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    foundationDate?: string;

    @ApiProperty({
        description: 'Logo da empresa',
        example: [{ url: 'https://...', public_id: '...' }],
    })
    @Expose()
    logo: any;

    @ApiProperty({
        description: 'Rua, número e complemento da sede principal.',
        example: 'Av. Paulista, 1000, 15º andar, São Paulo - SP',
    })
    @Expose()
    mainAddress: string;

    @ApiProperty({
        description: 'Setor de atuação (Ex: Tecnologia, Finanças).',
        example: 'Tecnologia da Informação',
    })
    @Expose()
    sector: string;

    @ApiProperty({
        description: 'Porte da empresa (Ex: Pequena, Grande).',
        example: 'Grande',
    })
    @Expose()
    size: string;

    @ApiProperty({
        description: 'Telefone principal da empresa.',
        example: '(11) 5555-1234',
        required: false,
    })
    @Expose()
    mainPhone?: string;

    @ApiProperty({
        description: 'Email de contato geral da empresa.',
        example: 'contato@idtech.com.br',
        required: false,
    })
    @Expose()
    generalEmail?: string;

    @ApiProperty({
        description: 'URL do website da empresa.',
        example: 'https://www.idtech.com.br',
        required: false,
    })
    @Expose()
    website?: string;

    @ApiProperty({
        description: 'Se a empresa está ativa.',
        example: true,
    })
    @Expose()
    isActive: boolean;

    @ApiProperty({
        description: 'Data de criação do registro.',
        example: '2025-10-15T17:47:24.509Z',
    })
    @Expose()
    createdAt: Date;

    @ApiProperty({
        description: 'Data da última atualização.',
        example: '2025-10-15T17:47:24.509Z',
    })
    @Expose()
    updatedAt: Date;
}
