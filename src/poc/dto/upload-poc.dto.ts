import { ApiProperty } from '@nestjs/swagger';
import { CreatePocDto } from './create-poc.dto'; 

export class UploadPocDto extends CreatePocDto {
    @ApiProperty({ type: 'string', format: 'binary', description: 'O arquivo PDF da Prova de Conceito (máx. 10MB).' })
    file: any;
}