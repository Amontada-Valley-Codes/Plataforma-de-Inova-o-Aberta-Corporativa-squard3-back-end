import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, BadRequestException, NotFoundException, Patch, HttpCode, DefaultValuePipe, ParseIntPipe, HttpException, HttpStatus } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { GetUser } from '../decorators/user.decorator';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { PaginatedQueryDto, UpdateStatusDto } from './dto/pagined-challenge.dto';
import { FunnelStage } from '@prisma/client';
import { Public } from 'src/decorators/public.decorator';
import { plainToInstance } from 'class-transformer';
import { ChallengeBasicResponseDto, ChallengeDetailedResponseDto, ChallengefindAllByEnterpriseResponseDto, ChallengeListDto, ChallengeResponseDto, FunnelBoardResponseDto, FunnelResponseDto, PublicChallengeResponseDto } from './dto/challenge-response.dto';
import { checkPrime } from 'crypto';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) { }

  @Post()
  @ApiOperation({
    summary: 'Criar um novo challenge',
    description: 'Permite que gestores de inovação registrem um novo challenge para sua corporação.'
  })
  @ApiBody({ type: CreateChallengeDto })
  @ApiResponse({ status: 201, description: 'Challenge criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados inválidos.' })
  create(@Body() dto: CreateChallengeDto, @GetUser() user: any) {
    const startDate = dto.startDate
    const endDate = dto.endDate
    const challenge = { ...dto, endDate, startDate }

    const response = this.challengesService.create(challenge, user.corporationId, user.userId)
    return plainToInstance(ChallengeResponseDto, response, {
      excludeExtraneousValues: true
    })
  }

  @Get()
  @ApiOperation({
    summary: 'Listar challenges da corporação',
    description: 'Retorna todos os challenges vinculados a uma corporção. **Usuários:** Gestor, Avaliador, Usuário Comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Lista de challenges da corporação retornada com sucesso.' })
  findAllByEnterprise(@GetUser() user: any) {
    const challenge = this.challengesService.findAllByEnterprise(user.corporationId);

    return plainToInstance(ChallengefindAllByEnterpriseResponseDto, challenge, {
      excludeExtraneousValues: true
    })
  }

  @Get('kanban')
  async findByFunnel(@GetUser() user: any) {
    const rawBoard = await this.challengesService.findByFunnel(user.corporationId);

    const result: Record<string, FunnelResponseDto[]> = {};

    Object.entries(rawBoard).forEach(([status, challenges]) => {
      result[status] = plainToInstance(FunnelResponseDto, challenges as any[], {
        excludeExtraneousValues: true,
      });
    });

    return result;
  }
  @Get('challengePagined')
  @ApiOperation({ summary: 'Lista desafios com paginação, mostrando apenas nome, setor, status, data de início e contagem de PoCs.' })
  @ApiQuery({ name: 'page', required: true, description: 'Número da página a ser retornada (baseado em 1).', type: Number })
  @ApiQuery({ name: 'limit', required: true, description: 'Número de itens por página.', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Lista de desafios retornada com sucesso.',
    type: [ChallengeListDto]
  })
  @ApiResponse({ status: 500, description: 'Erro interno do servidor.' })
  async findAllPagined(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<ChallengeListDto[]> {
    if (page < 1 || limit < 1) {
      throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
    }


    const challenges = await this.challengesService.findChallengesPaginated(page, limit);
    return plainToInstance(ChallengeListDto, challenges as any[], {
        excludeExtraneousValues: true,
      });
  }
  @Get('challengePaginedByCorporation')
  @ApiOperation({ summary: 'Lista desafios com paginação da corporação, mostrando apenas nome, setor, status, data de início e contagem de PoCs.' })
  @ApiQuery({ name: 'page', required: true, description: 'Número da página a ser retornada (baseado em 1).', type: Number })
  @ApiQuery({ name: 'limit', required: true, description: 'Número de itens por página.', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Lista de desafios retornada com sucesso.',
    type: [ChallengeListDto]
  })
  @ApiResponse({ status: 500, description: 'Erro interno do servidor.' })
  async findAllPaginedByCorporation(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @GetUser() user:any
  ): Promise<ChallengeListDto[]> {
    if (page < 1 || limit < 1) {
      throw new HttpException('Os parâmetros de página e limite devem ser maiores que zero.', HttpStatus.BAD_REQUEST);
    }


    const challenges = await this.challengesService.findChallengesPaginatedByEnterprise(page, limit,user.corporationId);
    return plainToInstance(ChallengeListDto, challenges as any[], {
        excludeExtraneousValues: true,
      });
  }
  @Get('quadro')
  @ApiOperation({ summary: 'Obter o quadro  completo' })
  @ApiOkResponse({ description: 'Quadro  retornado com sucesso.' })
  getBoard(@Query() query: PaginatedQueryDto, @GetUser() user: any) {
    return this.challengesService.getBoard(user.corporationId, query.limit);
  }
  @Get('coluna/:status')
  @ApiOperation({ summary: 'Obter challenges por status (coluna) com paginação' })
  @ApiParam({
    name: 'status',
    enum: FunnelStage,
    description: 'O status do FunnelStage (coluna) a ser consultado.',
    example: FunnelStage.GENERATION
  })
  @ApiOkResponse({ description: 'Lista paginada de challenges da coluna retornada com sucesso.' })
  getChallengesByStatus(
    @GetUser() user: any,
    @Param('status') status: FunnelStage,
    @Query() query: PaginatedQueryDto,
  ) {
    if (!Object.values(FunnelStage).includes(status)) {
      throw new BadRequestException('Status de FunnelStage inválido.');
    }

    return this.challengesService.getPaginatedColumn(
      user.corporationId,
      status,
      query.limit,
      query.offset,
    );
  }

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({ summary: 'Atualizar o status (coluna) de um challenge' })
  @ApiParam({
    name: 'id',
    description: 'ID do challenge a ser atualizado.',
    type: String,
    example: 'uuid-do-challenge-123'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: Object.values(FunnelStage),
          example: FunnelStage.PRE_SCREENING,
          description: 'Novo status do FunnelStage para o challenge.'
        },
      },
      required: ['status'], // O campo 'status' é obrigatório
    },
  })
  @ApiOkResponse({ description: 'Status do challenge atualizado com sucesso.' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.' })
  updateChallengeStatus(
    @GetUser() user: any,
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    try {
      const challenge = this.challengesService.updateStatus(user.corporationId, id, updateStatusDto.status);

      return plainToInstance(ChallengeResponseDto, challenge, {
        excludeExtraneousValues: true
      })
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  @Public()
  @Get('publicos')
  @ApiOperation({
    summary: 'Listar challenges públicos',
    description: 'Retorna todos os challenges vinculados a uma corporação. **Usuários:** Startups, público geral (sem login)'
  })
  @ApiResponse({ status: 200, description: 'Lista de challenges públicos retornada com sucesso.' })
  async findAllPublics() {
    const result = await this.challengesService.findAllPublics();

    return plainToInstance(PublicChallengeResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obter challenge (detalhes básicos)',
    description: 'Retorna os detalhes básicos de um challenge. **Usuários:** Startups, público geral, usuário comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes básicos do challenge retornados com sucesso.' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.' })
  async findOne(@Param('id') id: string, @GetUser() user: any) {
    const challenge = await this.challengesService.findOne(id, false, user.corporationId);

    return plainToInstance(ChallengeBasicResponseDto, challenge, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':id/detalhes')
  @ApiOperation({
    summary: 'Obter challenge (detalhes completos)',
    description: 'Retorna informações detalhadas de um challenge, incluindo dados da corporação. **Usuários:** Gestor, Avaliador.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes completos do challenge retornados com sucesso.' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.' })
  async findOneWithDetails(@Param('id') id: string, @GetUser() user: any) {
    const challenge = await this.challengesService.findOne(id, true, user.corporationId);
    return plainToInstance(ChallengeDetailedResponseDto, challenge, {
      excludeExtraneousValues: true,
    });
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Atualizar challenge',
    description: 'Permite que gestores atualizem as informações de um challenge existente.'
  })
  @UseGuards()
  @ApiResponse({ status: 200, description: 'Challenge atualizado com sucesso.' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.' })
  update(@Param('id') id: string, @Body() dto: UpdateChallengeDto) {
    const challenge = this.challengesService.update(id, dto);

    return plainToInstance(ChallengeResponseDto, challenge, {
      excludeExtraneousValues: true
    })
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Remover challenge',
    description: 'Permite que gestores removam um challenge do sistheme.'
  })
  @ApiResponse({ status: 200, description: 'Challenge removido com sucesso.' })
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.' })
  remove(@Param('id') id: string) {
    const challenge = this.challengesService.remove(id);

    return plainToInstance(ChallengeResponseDto, challenge, {
      excludeExtraneousValues: true
    })
  }
}
