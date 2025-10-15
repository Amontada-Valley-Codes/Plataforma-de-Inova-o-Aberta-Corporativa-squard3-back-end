import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Query, BadRequestException, NotFoundException, Patch, HttpCode } from '@nestjs/common';
import { ChallengesService } from './challenges.service';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { GetUser } from '../decorators/user.decorator';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { jwtAuthGuard } from '../auth/jwt.guard';
import { PaginatedQueryDto, UpdateStatusDto } from './dto/pagined-challenge.dto';
import { FunnelStage } from '@prisma/client';
import { Public } from 'src/decorators/public.decorator';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar um novo challenge',
    description: 'Permite que gestores de inovação registrem um novo challenge para sua corporação.'
  })
  @ApiBody({ type:CreateChallengeDto })
  @ApiResponse({ status: 201, description: 'Challenge criado com sucesso.'})
  @ApiResponse({ status: 400, description: 'Dados inválidos.'})
  create(@Body() dto: CreateChallengeDto, @GetUser() user:any) {
    return this.challengesService.create(dto,user.corporationId);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar challenges da corporação',
    description: 'Retorna todos os challenges vinculados a uma corporção. **Usuários:** Gestor, Avaliador, Usuário Comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Lista de challenges da corporação retornada com sucesso.'})
  findAllByEnterprise(@GetUser() user: any) {
    return this.challengesService.findAllByEnterprise(user.corporationId);
  }

  @Get('kanban')
  findByFunnel(@GetUser() user: any) {
    return this.challengesService.findByFunnel(user.corporationId)
  }
@Get('quadro')
  @ApiOperation({ summary: 'Obter o quadro  completo' })
  @ApiOkResponse({ description: 'Quadro  retornado com sucesso.' })
  getBoard(@Query() query: PaginatedQueryDto, @GetUser() user: any) {
    return this.challengesService.getBoard(user.corporationId,query.limit);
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
      return this.challengesService.updateStatus(user.corporationId,id, updateStatusDto.status);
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
  @ApiResponse({ status: 200, description: 'Lista de challenges públicos retornada com sucesso.'})
  findAllPublics() {
    return this.challengesService.findAllPublics()
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obter challenge (detalhes básicos)',
    description: 'Retorna os detalhes básicos de um challenge. **Usuários:** Startups, público geral, usuário comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes básicos do challenge retornados com sucesso.'})
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.'})
  findOne(@Param('id') id: string, @GetUser() user: any) {
    return this.challengesService.findOne(id,false, user.corporationId);
  }

  @Get(':id/detalhes')
  @ApiOperation({
    summary: 'Obter challenge (detalhes completos)',
    description: 'Retorna informações detalhadas de um challenge, incluindo dados da corporação. **Usuários:** Gestor, Avaliador.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes completos do challenge retornados com sucesso.'})
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.'})
  findOneWithDetails(@Param('id') id: string, @GetUser() user: any) {
    return this.challengesService.findOne(id, true, user.corporationId)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Atualizar challenge',
    description: 'Permite que gestores atualizem as informações de um challenge existente.'
  })
  @ApiResponse({ status: 200, description: 'Challenge atualizado com sucesso.'})
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.'})
  @UseGuards()
  update(@Param('id') id: string, @Body() dto: UpdateChallengeDto) {
    return this.challengesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Remover challenge',
    description: 'Permite que gestores removam um challenge do sistheme.'
  })
  @ApiResponse({ status: 200, description: 'Challenge removido com sucesso.'})
  @ApiResponse({ status: 404, description: 'Challenge não encontrado.'})
  remove(@Param('id') id: string) {
    return this.challengesService.remove(id);
  }
}
