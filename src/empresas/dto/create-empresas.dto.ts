import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString} from "class-validator";

export class CreateEmpresasDto {
    @ApiProperty({example: "Amontada Valley", description: "Nome da empresa"})
    @IsString()
    @IsNotEmpty({message: "O nome da empresa é obrigatório"})
    nome: string
    
    @ApiProperty({example: "12.345.678/0001-95", description: "Cnpj da empresa"})
    @IsString()
    @IsNotEmpty({message: "o cnpj é obrigatório"})
    cnpj: string

}