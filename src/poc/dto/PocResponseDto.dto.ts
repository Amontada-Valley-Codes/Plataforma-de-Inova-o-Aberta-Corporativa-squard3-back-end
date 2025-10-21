import { ApiProperty } from "@nestjs/swagger";
import { Expose, Transform } from "class-transformer";

export class PocResponseDto {
    @ApiProperty({ format: 'uuid' })
    @Expose()
    id: string;

    @ApiProperty()
    @Expose()
    title: string;

    @ApiProperty()
    @Expose()
    description: string;

    @ApiProperty()
    @Expose()
    contactPerson:string;
    
    @ApiProperty({ format: 'uuid' })
    @Expose()
    challengeId:string;
    
    @ApiProperty({ format: 'uuid' })
    @Expose()
    startupId:string;

    
    @ApiProperty({ format: 'uuid' })
    @Expose()
    createdById:string;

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
}