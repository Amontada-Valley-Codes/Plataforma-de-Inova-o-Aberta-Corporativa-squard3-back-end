import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBody, ApiResponse } from '@nestjs/swagger';
import { MaturityStage, StartupStatus, UserRole } from '@prisma/client';

import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupStatusDto } from './dto/update-startup-status.dto';

import { jwtAuthGuard } from '../auth/jwt.guard';
import { AdminGuard } from 'src/auth/guards/admin.guard';


@Controller('startups')
export class StartupsController {
  constructor(private readonly startupsService: StartupsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista startups com filtros. Por padrão, lista apenas as APROVADAS.' })
  @ApiQuery({ description: 'Filtra por tecnologia (busca parcial).', name: 'technologies', required: false })
  @ApiQuery({ description: 'Filtra por setor (área de expertise, busca parcial).', name: 'sector', required: false })
  @ApiQuery({ description: 'Filtra por problema resolvido (busca parcial).', name: 'problemsSolved', required: false })
  @ApiQuery({ 
    description: 'Filtra por estágio de maturidade.', 
    name: 'MaturityStage', 
    enum: MaturityStage, 
    required: false 
  })
  @ApiQuery({ 
    description: 'Filtra por status de aprovação. Se fornecido, sobrepõe o filtro padrão de APENAS APROVADAS.', 
    name: 'startupStatus', 
    enum: StartupStatus, 
    required: false 
  })
  @ApiResponse({ status: 200, description: 'Retorna a lista de startups encontradas.' })
  async findAll(
    @Query('technologies') technologies?: string,
    @Query('sector') sector?: string,
    @Query('problemsSolved') problemsSolved?: string,
    @Query('MaturityStage') MaturityStage?: MaturityStage,
    @Query('startupStatus') startupStatus?: StartupStatus, 
  ) {
    return this.startupsService.findAll({ technologies, sector, problemsSolved, MaturityStage, startupStatus });
  }

  @Get(':name')
  @ApiOperation({ summary: 'Busca startups pelo nome (busca parcial).' })
  @ApiParam({ description: 'O nome (ou parte do nome) da startup a ser buscada.', name: 'name', required: true })
  @ApiResponse({ status: 200, description: 'Retorna a lista de startups cujos nomes correspondem à busca.' })
  @ApiResponse({ status: 404, description: 'Nenhuma startup encontrada com o nome fornecido.' })
  async findName(@Param('name') name: string) {
    return this.startupsService.findByName(name);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submissão de uma nova startup. O status inicial é PENDING.' })
  @ApiBody({ type: CreateStartupDto, description: 'Dados completos da startup a ser criada.' })
  @ApiResponse({ status: 201, description: 'Startup e usuário membro criado com sucesso.' })
  @ApiResponse({ status: 409, description: 'Conflito: CNPJ ou Email já cadastrado.' })
  async createStartup(@Body() createDto: CreateStartupDto) {
    return this.startupsService.create(createDto);
  }

  @Patch(':id/status')
  @UseGuards(jwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Atualiza o status de aprovação/desativação de uma startup.',
    description: 'Requer autenticação JWT e role de **ADMIN**. Ao aprovar, o role dos usuários vinculados é confirmado como STARTUP_MEMBER. Se o status for REJECTED ou DISABLED, o campo "reason" é obrigatório.'
  })
  @ApiParam({ name: 'id', description: 'O ID (UUID) da startup a ser atualizada.', required: true })
  @ApiBody({ type: UpdateStartupStatusDto, description: 'O novo status e a razão, se aplicável.' })
  @ApiResponse({ status: 200, description: 'Status e role do usuário atualizados com sucesso.' })
  @ApiResponse({ status: 401, description: 'Não autorizado (Token inválido ou ausente).' })
  @ApiResponse({ status: 403, description: 'Proibido (Usuário não é ADMIN).' })
  @ApiResponse({ status: 404, description: 'Startup não encontrada.' })
  async updateStatus(
    @Param('id') startupId: string,
    @Body() updateDto: UpdateStartupStatusDto,
  ) {
    const { status, reason } = updateDto;

    return this.startupsService.updateStatus(
      startupId,
      status,
      reason,
    );
  }
}