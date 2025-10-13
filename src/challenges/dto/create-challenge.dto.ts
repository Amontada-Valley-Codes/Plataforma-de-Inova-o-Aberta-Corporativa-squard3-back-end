import { PublishOption } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from '@nestjs/swagger';

export class CreateChallengeDto {
    @ApiProperty({
        description: 'O nome (título) do desafio.',
        example: 'Desafio de Otimização Logística 2026',
    })
    @IsString()
    @IsNotEmpty()
    name: string

    @ApiProperty({
        description: 'A data de início do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-03-01T00:00:00.000Z',
    })
    @IsDateString()
    startDate: Date

    @ApiProperty({
        description: 'A data final do desafio no formato ISO 8601 (AAAA-MM-DDTHH:mm:ssZ).',
        example: '2026-05-31T23:59:59.999Z',
    })
    @IsDateString()
    endDate: Date

    @ApiProperty({
        description: 'O tema principal ou a área de foco do desafio.',
        example: 'Sustentabilidade e Redução de Carbono na Cadeia de Suprimentos',
    })
    @IsString()
    @IsNotEmpty()
    theme: string

    @ApiProperty({
        description: 'Opção de publicação do desafio (PUBLIC: Aberto a todos, RESTRICTED: Apenas para convidados/grupos).',
        enum: PublishOption,
        example: PublishOption.RESTRICTED,
    })
    @IsEnum(PublishOption)
    publishOption: PublishOption
    
}