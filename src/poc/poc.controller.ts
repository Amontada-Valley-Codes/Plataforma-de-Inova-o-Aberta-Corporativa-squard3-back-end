import { Controller, Post, Body, UseInterceptors, UploadedFile, Delete, Param, HttpStatus, BadRequestException, HttpCode, UseGuards, Get, NotFoundException, Patch } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreatePocDto } from './dto/create-poc.dto';
import { PocService } from './poc.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { UploadPocDto } from './dto/upload-poc.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { multerConfig } from 'src/file/multer-config';
import { multerOptions } from 'src/file/uploads.config';
import { plainToInstance } from 'class-transformer';
import { PocResponseDto } from './dto/PocResponseDto.dto';
import { UpdatePocStatusDto } from './dto/update-poc-status.dto';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('poc')
export class PocController {
  constructor(private readonly pocService: PocService) { }

  @Post()
  @ApiOperation({ summary: 'Cria uma nova Prova de Conceito (POC) com upload de arquivo PDF.' })
  @ApiConsumes('multipart/form-data') // Define que a requisição é do tipo formulário de arquivo
  @ApiResponse({ status: 201, description: 'POC criada com sucesso.', type: UploadPocDto /* Substitua pelo seu modelo de retorno do Prisma */ })
  @ApiResponse({ status: 400, description: 'Requisição inválida (arquivo ausente, tipo incorreto, ou dados inválidos).' })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  @ApiBody({
  schema: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      description: { type: 'string' },
      contactPerson: { type: 'string' },
      challengeId: { type: 'string', format: 'uuid' },
      file: { 
        type: 'string', 
        format: 'binary',
        description: 'Arquivo PDF (máx. 10MB)',
      },
    },
    required: ['title', 'description','contactPerson','challengeId', 'file',], 
  },
})
  async create(
    @Body() body: CreatePocDto,
    @UploadedFile() file: Express.Multer.File,
    @GetUser() user:any
  ) {
    if (!file) {
      throw new BadRequestException('O arquivo PDF da Prova de Conceito é obrigatório.');
    }
    return this.pocService.create(body, file,user.userId,user.startupId);
  }
  @Get()
  @ApiOperation({ summary: 'Lista todas as Provas de Conceito (POCs).' })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de POCs recuperada com sucesso.',
    type:PocResponseDto
  }) 
  async findAll() {
    const poc = await this.pocService.findAll();

    return plainToInstance(PocResponseDto, poc, {
      excludeExtraneousValues: true
    })
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca uma Prova de Conceito (POC) pelo ID.' })
  @ApiParam({ name: 'id', description: 'UUID da Prova de Conceito', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'POC encontrada com sucesso.', type:PocResponseDto})
  @ApiResponse({ status: 404, description: 'POC não encontrada.' })
  async findOne(@Param('id') id: string) {
    const poc = await this.pocService.findOne(id);
    
    return plainToInstance(PocResponseDto, poc, {
      excludeExtraneousValues: true
    })
  }
  @Patch(':id/status')
  @ApiOperation({ summary: 'Atualiza o status de um Proof of Concept (PoC) pelo ID.' })
  @ApiParam({ name: 'id', description: 'ID (UUID) do Proof of Concept a ser atualizado.', type: 'string', example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef' })
  @ApiBody({ type: UpdatePocStatusDto, description: 'O objeto contendo o novo status.' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Status do PoC atualizado com sucesso.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'PoC com o ID fornecido não foi encontrado.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Dados de entrada inválidos (ex: status fora do enum).' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdatePocStatusDto,
  ) {

    return await this.pocService.updateStatus(id, updateStatusDto.status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Deleta uma POC existente e remove o arquivo associado.' })
  @ApiParam({ name: 'id', description: 'UUID da Prova de Conceito', type: 'string' })
  @ApiResponse({ status: 204, description: 'POC deletada com sucesso.' })
  @ApiResponse({ status: 404, description: 'POC não encontrada.' })
  async delete(@Param('id') id: string) {
    return await this.pocService.delete(id);
  }
}