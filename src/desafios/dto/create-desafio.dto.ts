import { Opcao } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsString, IsUUID } from "class-validator";

export class CreateDesafioDto {
    @IsString()
    @IsNotEmpty()
    nome: string

    @IsDateString()
    dataDeInicio: Date

    @IsDateString()
    dataDeFim: Date

    @IsString()
    @IsNotEmpty()
    tema: string

    @IsEnum(Opcao)
    publicar: Opcao

    @IsUUID()
    corporacaoId: string
}
