import { ApiProperty } from '@nestjs/swagger';
import { challengeSector, PublishOption, FunnelStage, UserRole } from '@prisma/client';
import { Expose, Transform, Type } from 'class-transformer';

export class ChallengeResponseDto {
    @ApiProperty()
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    name: string;

    @ApiProperty({
        description: 'Data de início (formato ISO ou yyyy-MM-dd)',
        example: '2026-03-01',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    startDate: string | null;

    @ApiProperty({
        description: 'Data final (formato ISO ou yyyy-MM-dd)',
        example: '2026-05-31',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    endDate: string | null;

    @ApiProperty({ enum: challengeSector })
    @Expose()
    sector: challengeSector;

    @ApiProperty()
    @Expose()
    description: string;

    @ApiProperty({ enum: PublishOption })
    @Expose()
    publishOption: PublishOption;

    @ApiProperty({ enum: FunnelStage })
    @Expose()
    status: FunnelStage;

    @ApiProperty()
    @Expose()
    corporationId: string;

    @ApiProperty()
    @Expose()
    createdAt: Date;

    @ApiProperty()
    @Expose()
    updatedAt: Date;
}

class CorporationResponseDto {
    @ApiProperty()
    @Expose()
    tradingName: string;

    @ApiProperty()
    @Expose()
    logo: string;
}

export class ChallengefindAllByEnterpriseResponseDto {
    @ApiProperty()
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    name: string;

    @ApiProperty({
        description: 'Data de início (formato ISO ou yyyy-MM-dd)',
        example: '2026-03-01',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    startDate: string | null;

    @ApiProperty({
        description: 'Data final (formato ISO ou yyyy-MM-dd)',
        example: '2026-05-31',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    endDate: string | null;

    @ApiProperty({ enum: challengeSector })
    @Expose()
    sector: challengeSector;

    @ApiProperty()
    @Expose()
    description: string;

    @ApiProperty({ enum: PublishOption })
    @Expose()
    publishOption: PublishOption;

    @ApiProperty({ enum: FunnelStage })
    @Expose()
    status: FunnelStage;

    @ApiProperty()
    @Expose()
    corporationId: string;

    @ApiProperty()
    @Expose()
    createdAt: Date;

    @ApiProperty({ type: CorporationResponseDto }) // Informa ao Swagger a estrutura
    @Type(() => CorporationResponseDto)            // Essencial: Diz ao class-transformer para usar o DTO
    @Expose()
    corporation: CorporationResponseDto;

}

export class FunnelResponseDto {
    @ApiProperty()
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    name: string;

    @ApiProperty({
        description: 'Data de início (formato ISO ou yyyy-MM-dd)',
        example: '2026-03-01',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    startDate: string

    @ApiProperty({
        description: 'Data final (formato ISO ou yyyy-MM-dd)',
        example: '2026-05-31',
    })
    @Expose()
     @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
    endDate: string 

    @ApiProperty({ enum: challengeSector })
    @Expose()
    sector: challengeSector;

    @ApiProperty()
    @Expose()
    description: string;

    @ApiProperty({ enum: PublishOption })
    @Expose()
    publishOption: PublishOption;

    @ApiProperty({ enum: FunnelStage })
    @Expose()
    status: FunnelStage;

    @ApiProperty()
    @Expose()
    corporationId: string;

    @ApiProperty()
    @Expose()
    createdAt: Date;

    @ApiProperty()
    @Expose()
    updatedAt: Date;

    @ApiProperty()
    @Expose()
    _count: {
        comments: number;
        votes: number;
    }
}

export class FunnelBoardResponseDto {
  @ApiProperty({ type: () => [FunnelResponseDto] })
  GENERATION: FunnelResponseDto[];

  @ApiProperty({ type: () => [FunnelResponseDto] })
  PRE_SCREENING: FunnelResponseDto[];

  @ApiProperty({ type: () => [FunnelResponseDto] })
  IDEATION: FunnelResponseDto[];

  @ApiProperty({ type: () => [FunnelResponseDto] })
  DETAILED_SCREENING: FunnelResponseDto[];

  @ApiProperty({ type: () => [FunnelResponseDto] })
  EXPERIMENTATION: FunnelResponseDto[];
}

class PublicChallengeCorporationDto {
    @ApiProperty()
    @Expose()
    tradingName: string;

    @ApiProperty()
    @Expose()
    logo: string;
  
}

export class PublicChallengeResponseDto {
  @ApiProperty({
    description: 'ID do desafio',
    example: '5c7eb51b-d18b-49bb-8d7c-9b9b98a183bd',
  })
  @Expose()
  id: string;

  @ApiProperty({
    description: 'Nome do desafio',
    example: 'Labubu',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: "Data de iníco",
    example: "2026-06-30"
  })
  @Expose()
  @Transform(({value}) => {
    if (!value) return undefined

    const date = new Date(value)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${day}-${month}-${year}`
  })
  startDate: string

  @ApiProperty({
    description: 'Data final no formato yyyy-MM-dd',
    example: '2026-05-30',
  })
  @Expose()
   @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
  endDate: string;

  @ApiProperty({ enum: challengeSector})
  @Expose()
  sector: challengeSector

  @ApiProperty({
    description: 'Descrição do desafio',
    example: 'Projetos de impacto que utilizem IA...',
  })
  @Expose()
  description: string;

  @ApiProperty({enum: FunnelStage})
  @Expose()
  status: FunnelStage

  @ApiProperty()
  @Expose()
  corporationId: string

  @ApiProperty({
    description: 'Informações da corporação',
    type: () => PublicChallengeCorporationDto,
  })
  @Expose()
  @Type(() => PublicChallengeCorporationDto)
  corporation: PublicChallengeCorporationDto;
}

export class ChallengeBasicResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  description: string;

  @ApiProperty({ enum: challengeSector })
  @Expose()
  sector: challengeSector;

  @ApiProperty({ enum: PublishOption })
  @Expose()
  publishOption: PublishOption;

  @ApiProperty({ enum: FunnelStage })
  @Expose()
  status: FunnelStage;

  @ApiProperty({
    description: 'Data de início no formato yyyy-MM-dd',
    example: '2026-03-01',
  })
  @Expose()
   @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
  startDate: string;

  @ApiProperty({
    description: 'Data final no formato yyyy-MM-dd',
    example: '2026-05-31',
  })
  @Expose()
   @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
  endDate: string;

  @ApiProperty()
  @Expose()
  corporationId: string;
}

class CorporationUserDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty({ enum: UserRole })
  @Expose()
  role: UserRole;
}

class ChallengeDetailCorporationDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  legalName: string;

  @ApiProperty()
  @Expose()
  cnpj: string;

  @ApiProperty({ type: () => [CorporationUserDto] })
  @Expose()
  @Type(() => CorporationUserDto)
  users: CorporationUserDto[];
}

export class ChallengeDetailedResponseDto {
  @ApiProperty()
  @Expose()
  id: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Data de início (yyyy-MM-dd)',
    example: '2026-02-28',
  })
  @Expose()
 @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
  startDate: string;

  @ApiProperty({
    description: 'Data final (yyyy-MM-dd)',
    example: '2026-05-30',
  })
  @Expose()
  @Transform(({ value }) => {
        if (!value) return undefined

        const date = new Date(value)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${day}-${month}-${year}`
    })
  endDate: string;

  @ApiProperty({ enum: challengeSector })
  @Expose()
  sector: challengeSector;

  @ApiProperty()
  @Expose()
  description: string;

  @ApiProperty({ enum: PublishOption })
  @Expose()
  publishOption: PublishOption;

  @ApiProperty()
  @Expose()
  corporationId: string;

  @ApiProperty({ enum: FunnelStage })
  @Expose()
  status: FunnelStage;

  @ApiProperty({ type: () => ChallengeDetailCorporationDto })
  @Expose()
  @Type(() => ChallengeDetailCorporationDto)
  corporation: ChallengeDetailCorporationDto;
}
export class ChallengeListDto {
    @ApiProperty({ format: 'uuid', description: 'ID do Desafio.' })
    @Expose()
    id: string;

    @ApiProperty({ description: 'Nome do Desafio.' })
    @Expose()
    name: string;

    @ApiProperty({ enum: challengeSector, description: 'Setor de atuação do desafio (ex: challengeSector).' })
    @Expose()
    sector: challengeSector

    @ApiProperty({ enum: FunnelStage, description: 'Estágio atual do desafio (ex: FunnelStage).' })
    @Expose()
    status: FunnelStage; 

    @ApiProperty({ type: Date, description: 'Data de início do desafio.', example: '2024-01-15T00:00:00.000Z' })
    @Expose()
    startDate: Date;

    @ApiProperty({ description: 'Número de Provas de Conceito (PoCs) ligadas a este desafio.' })
    @Expose()
    @Transform(({ obj }) => obj._count?.pocs, { toClassOnly: true })
    pocCount: number;
}