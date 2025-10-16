import { PublishOption, challengeSector } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsString, IsUUID } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from "class-transformer";
export class CreateChallengeDto {
    @ApiProperty({
        description: 'O nome (título) do desafio.',
        example: 'Desafio de Otimização Logística 2026',
    })
    @IsString()
    @IsNotEmpty()
    @Expose()
    name: string;

    @ApiProperty({
        description: 'A data de início do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-03-01',
    })
    @IsDateString()
    @Expose()
    @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    })
    startDate: string

    @ApiProperty({
        description: 'A data final do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-05-31',
    })
    @IsDateString()
    @Expose()
    @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    })
    endDate: string

    @ApiProperty({
        description: 'O setor ou tema principal do desafio.',
        enum: challengeSector,
        example: challengeSector.TECHNOLOGY,
    })
    @IsEnum(challengeSector)
    @Expose()
    sector: challengeSector;

    @ApiProperty({
        description: 'A descrição detalhada do desafio.',
        example: 'Projetos de impacto que utilizem IA para otimizar rotas e reduzir o consumo de combustível.',
    })
    @IsString()
    @IsNotEmpty()
    @Expose()
    description: string;

    @ApiProperty({
        description: 'Opção de publicação do desafio (PUBLIC: Aberto a todos, RESTRICTED: Apenas para convidados/grupos).',
        enum: PublishOption,
        example: PublishOption.RESTRICTED,
    })
    @IsEnum(PublishOption)
    @Expose()
    publishOption: PublishOption;

}