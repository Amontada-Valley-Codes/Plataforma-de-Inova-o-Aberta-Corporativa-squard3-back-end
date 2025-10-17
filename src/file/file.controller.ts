import { Body, Controller, Get, HttpStatus, Param, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody, ApiParam, ApiProperty } from '@nestjs/swagger'; // Importações do Swagger
import { multerOptions } from './uploads.config';
import type { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

// Reafirmando os caminhos
const PERSISTENT_MOUNT_PATH = '/data'; 
const UPLOADS_DESTINATION = path.join(PERSISTENT_MOUNT_PATH, 'uploads');

// Interface para o corpo da requisição multipart/form-data
// Usada no ApiBody do Swagger
class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'O arquivo a ser enviado (PDF, Imagem, etc.)' })
  file: any;
}

// Classe de Resposta para o Upload
class UploadResponseDto {
    @ApiProperty({ example: 'Arquivo enviado com sucesso para o Volume.' })
    message: string;

    @ApiProperty({ example: 'documento-1678886400000-1234.pdf', description: 'Nome do arquivo salvo no disco persistente' })
    fileName: string;

    @ApiProperty({ example: 'documento.pdf', description: 'Nome original do arquivo' })
    originalName: string;

    @ApiProperty({ example: '/data/uploads/documento-1678886400000-1234.pdf', description: 'Caminho completo no Volume da Railway' })
    path: string;
}

@ApiTags('Arquivos e Uploads') // Agrupa as rotas no Swagger
@Controller('file')
export class FileController {
    
    // --- Rota de Upload ---
    
    @Post('upload')
    @ApiOperation({ summary: 'Envia um arquivo para o Volume de Armazenamento Persistente' })
    @ApiConsumes('multipart/form-data') // Indica que o corpo é um formulário com arquivo
    @ApiBody({
        description: 'Upload de arquivo',
        type: FileUploadDto, // Referencia o DTO que define o campo 'file' como binário
    })
    @ApiResponse({ 
        status: 201, 
        description: 'Arquivo enviado com sucesso. Retorna os dados para registro no DB.',
        type: UploadResponseDto,
    })
    @ApiResponse({ status: 400, description: 'Nenhum arquivo enviado.' })
    @UseInterceptors(FileInterceptor('file', multerOptions))
    uploadFile(@UploadedFile() file: Express.Multer.File, @Body() body: any): UploadResponseDto {
        if (!file) {
            // Em um ambiente de produção, seria melhor lançar uma exceção NestJS (ex: BadRequestException)
            throw new Error('Nenhum arquivo enviado.'); 
        }
        
        return { 
            message: 'Arquivo enviado com sucesso para o Volume.',
            fileName: file.filename,
            originalName: file.originalname,
            path: file.path,
        };
    }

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
        
        const filePath = path.join(UPLOADS_DESTINATION, filename);
        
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