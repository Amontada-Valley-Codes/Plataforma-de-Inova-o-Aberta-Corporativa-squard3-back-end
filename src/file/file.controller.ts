import {Controller, Get, HttpStatus, Param, Res} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, } from '@nestjs/swagger';
import type { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { UPLOAD_PATH } from 'src/config/upload-path';

@ApiTags('Arquivos')
@Controller('file')
export class FileController {
    // --- Rota de Download / Visualização ---

    @Get(':filename')
    @ApiOperation({ summary: 'Recupera um arquivo específico pelo nome para visualização/download' })
    @ApiParam({
        name: 'filename',
        description: 'O nome do arquivo (fileName) retornado após o upload (ex: documento-1234.pdf)',
        example: 'documento-1678886400000-1234.pdf',
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Arquivo encontrado e servido. (Retorna o arquivo binário)',
        content: {
            'application/pdf': {}, // Exemplo de um Content-Type esperado
            'image/jpeg': {},      // Exemplo de outro Content-Type
     
        }
    })
    @ApiResponse({ status: 404, description: 'Arquivo não encontrado.' })
    getFile(@Param('filename') filename: string, @Res() res: Response) {
        
        const filePath = path.join(UPLOAD_PATH, filename);
        
        if (!fs.existsSync(filePath)) {
            // Retorna a resposta JSON de erro
            return res.status(HttpStatus.NOT_FOUND).json({ message: 'Arquivo não encontrado.' });
        }

        return res.sendFile(filePath, (err) => {
            if (err) {
                console.error('Erro ao servir arquivo:', err.message);
                
                // Verifica se os headers ainda podem ser enviados
                if (!res.headersSent) {
                    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ 
                        message: 'Erro ao processar o arquivo.',
                        error: err.message
                    });
                }
            }
        });
    }
}