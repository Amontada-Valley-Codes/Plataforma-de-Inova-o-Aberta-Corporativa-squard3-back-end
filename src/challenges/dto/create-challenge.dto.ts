import { PublishOption, challengeSector } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsString, IsUUID } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';
export class CreateChallengeDto {
    @ApiProperty({
        description: 'O nome (título) do desafio.',
        example: 'Desafio de Otimização Logística 2026',
    })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({
        description: 'A data de início do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-03-01T00:00:00.000Z',
    })
    @IsDateString()
    startDate: Date;

    @ApiProperty({
        description: 'A data final do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-05-31T23:59:59.999Z',
    })
    @IsDateString()
    endDate: Date;

    @ApiProperty({
        description: 'O setor ou tema principal do desafio.',
        enum: challengeSector,
        example: challengeSector.TECHNOLOGY,
    })
    @IsEnum(challengeSector)
    sector: challengeSector;

    @ApiProperty({
        description: 'A descrição detalhada do desafio.',
        example: 'Projetos de impacto que utilizem IA para otimizar rotas e reduzir o consumo de combustível.',
    })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({
        description: 'Opção de publicação do desafio (PUBLIC: Aberto a todos, RESTRICTED: Apenas para convidados/grupos).',
        enum: PublishOption,
        example: PublishOption.RESTRICTED,
    })
    @IsEnum(PublishOption)
    publishOption: PublishOption;

}