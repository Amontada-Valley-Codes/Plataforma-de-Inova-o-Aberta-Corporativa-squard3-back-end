import { ApiProperty } from "@nestjs/swagger";
import { Expose, Transform, Type } from "class-transformer";

class PocStartupResponseDto {
    @ApiProperty({ description: 'Nome da Startup.' })
    @Expose()
    name: string;

    @ApiProperty({ description: 'Área de expertise da Startup' })
    @Expose()
    areaOfExpertise: string;
}
export class PocResponseDto {
    @ApiProperty({ format: 'uuid', description: 'ID único da Prova de Conceito.' })
    @Expose()
    id: string; 

    @ApiProperty({ description: 'Título da Prova de Conceito.' })
    @Expose()
    title: string;

    @ApiProperty({ description: 'Descrição detalhada da Prova de Conceito.' })
    @Expose()
    description: string;

    @ApiProperty({ description: 'Nome da pessoa de contato para a PoC.' })
    @Expose()
    contactPerson: string;
    
    @ApiProperty({ format: 'uuid', description: 'ID do Desafio ao qual esta PoC está relacionada.' })
    @Expose()
    challengeId: string; 
    
    @ApiProperty({ format: 'uuid', description: 'ID da Startup que submeteu a PoC.' })
    @Expose()
    startupId: string; 

    
    @ApiProperty({ format: 'uuid', description: 'ID do usuário que criou o registro da PoC.' })
    @Expose()
    createdById: string; 

    @ApiProperty({ description: 'URL completa para download do arquivo PDF.' })
    @Expose()
    @Transform(({ value }) => {
        if (value) {
            const API_PORT = process.env.API_PORT ?? 3000;
            const LINK_SERVIDOR = process.env.LINK_SERVIDOR ?? `http://localhost:${API_PORT}`
            const BASE_FILE_URL = `${LINK_SERVIDOR}/file/`;
            
            const filePathSegment =  value;
            
            return `${BASE_FILE_URL}${filePathSegment}`;
        }
        return null;
    })
    filePath: string;

    status:string;
   
    @ApiProperty({ type: () => PocStartupResponseDto, description: 'Informações simplificadas da Startup.' })
    @Expose()
    @Type(() => PocStartupResponseDto)
    startup: PocStartupResponseDto;
}