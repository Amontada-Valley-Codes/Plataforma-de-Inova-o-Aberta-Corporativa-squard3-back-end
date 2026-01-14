import { Controller, Post, Body, UseInterceptors, UploadedFile, Delete, Param, HttpStatus, BadRequestException, HttpCode, UseGuards, Get, NotFoundException, Patch, Query, DefaultValuePipe, ParseIntPipe, HttpException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreatePocDto } from './dto/create-poc.dto';
import { PocService } from './poc.service';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { UploadPocDto } from './dto/upload-poc.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { multerConfig } from 'src/file/multer-config';
import { multerOptions } from 'src/file/uploads.config';
import { plainToInstance } from 'class-transformer';
import { PocResponseDto } from './dto/PocResponseDto.dto';
import { UpdatePocStatusDto } from './dto/update-poc-status.dto';
import { GetPocFilterDto, PaginatedPocResponseDto } from './dto/get-poc-filter.dto';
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
      required: ['title', 'description', 'contactPerson', 'challengeId', 'file',],
    },
  })
  async create(
    @Body() body: CreatePocDto,
    @UploadedFile() file: Express.Multer.File,
    @GetUser() user: any
  ) {
    if (!file) {
      throw new BadRequestException('O arquivo PDF da Prova de Conceito é obrigatório.');
    }
    return await this.pocService.create(body, file, user.userId, user.startupId);
  }
  @Get()
  @ApiOperation({ summary: 'Lista todas as Provas de Conceito (POCs).' })
  @ApiResponse({
    status: 200,
    description: 'Lista de POCs recuperada com sucesso.',
    type: PocResponseDto
  })
  async findAll() {
    const poc = await this.pocService.findAll();

    return await plainToInstance(PocResponseDto, poc, {
      excludeExtraneousValues: true
    })
  }

  @Get('PaginedByCorporation')
  @ApiOperation({
    summary: 'Lista paginada de POCs da Corporação do Usuário Logado',
    description: 'Retorna todos os Proofs of Concept associados aos desafios criados pela Corporação do usuário autenticado.'
  })

  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número da página. Padrão: 1',
    example: 1
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Número de itens por página. Padrão: 10',
    example: 10
  })

  @ApiResponse({
    status: 200,
    description: 'Lista de POCs paginada com sucesso.',
  })

  @ApiResponse({
    status: 400,
    description: 'Os parâmetros de página ou limite são inválidos.'
  })
  async getPaginatedPocsByCorporation(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @GetUser() user: any
  ) {

    if (page < 1 || limit < 1) {
      throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
    }

    return await this.pocService.findPaginedPocByCorporation(page, limit, user.corporationId);

  }

  @Get('PaginedAll')
  @ApiOperation({
    summary: 'Lista paginada de todos os POCs',
    description: 'Retorna todos os Proofs of Concept de todos os desafios'
  })

  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número da página. Padrão: 1',
    example: 1
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Número de itens por página. Padrão: 10',
    example: 10
  })

  @ApiResponse({
    status: 200,
    description: 'Lista de POCs paginada com sucesso.',
    // type: PaginatedPocResponseDto, // Mantenha o type de resposta se definiu
  })

  @ApiResponse({
    status: 400,
    description: 'Os parâmetros de página ou limite são inválidos.'
  })
  async getPaginatedPocsAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {

    if (page < 1 || limit < 1) {
      throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
    }

    return await this.pocService.findPaginedAllPoc(page, limit);
  }

  @Get('filter/')
  @ApiOperation({ summary: 'Listar POCs filtradas com paginação' })
  @ApiResponse({
    status: 200,
    type: PaginatedPocResponseDto
  })
  async findByfilter(@Query() filterDto: GetPocFilterDto) {

    if (filterDto.page < 1 || filterDto.limit < 1) {
      throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
    }

    const { data, meta } = await this.pocService.filter(filterDto);

    const instances = plainToInstance(PocResponseDto, data, {
      excludeExtraneousValues: true,
    });

    return { data: instances, meta };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca uma Prova de Conceito (POC) pelo ID.' })
  @ApiParam({ name: 'id', description: 'UUID da Prova de Conceito', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'POC encontrada com sucesso.', type: PocResponseDto })
  @ApiResponse({ status: 404, description: 'POC não encontrada.' })
  async findOne(@Param('id') id: string) {
    const poc = await this.pocService.findOne(id);

    return await plainToInstance(PocResponseDto, poc, {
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