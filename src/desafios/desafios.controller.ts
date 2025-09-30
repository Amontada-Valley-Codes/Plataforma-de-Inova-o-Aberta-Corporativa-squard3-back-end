import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards } from '@nestjs/common';
import { DesafiosService } from './desafios.service';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('desafios')
export class DesafiosController {
  constructor(private readonly desafiosService: DesafiosService) {}

  @Post()
  @ApiOperation({
    summary: 'Criar um novo desafio',
    description: 'Permite que gestores de inovação registrem um novo desafio para sua corporação.'
  })
  @ApiResponse({ status: 201, description: 'Desafio criado com sucesso.'})
  @ApiResponse({ status: 400, description: 'Dados inválidos.'})
  create(@Body() dto: CreateDesafioDto, @GetUser() user:any) {
    return this.desafiosService.create(dto,user.corporacaoId);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar desafios da corporação',
    description: 'Retorna todos os desafios vinculados a uma corporção. **Usuários:** Gestor, Avaliador, Usuário Comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Lista de desafios da corporação retornada com sucesso.'})
  findAllByEnterprise(@GetUser() user: any) {
    return this.desafiosService.findAllByEnterprise(user.corporacaoId);
  }

  @Get('kanban')
  findByFunnel() {
    return this.desafiosService.findByFunnel()
  }

  @Get('publicos')
  @ApiOperation({
    summary: 'Listar desafios públicos',
    description: 'Retorna todos os desafios vinculados a uma corporação. **Usuários:** Startups, público geral (sem login)'
  })
  @ApiResponse({ status: 200, description: 'Lista de desafios públicos retornada com sucesso.'})
  findAllPublics() {
    return this.desafiosService.findAllPublics()
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obter desafio (detalhes básicos)',
    description: 'Retorna os detalhes básicos de um desafio. **Usuários:** Startups, público geral, usuário comum da corporação.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes básicos do desafio retornados com sucesso.'})
  @ApiResponse({ status: 404, description: 'Desafio não encontrado.'})
  findOne(@Param('id') id: string, @GetUser() user: any) {
    return this.desafiosService.findOne(id,false, user.corporacaoId);
  }

  @Get(':id/detalhes')
  @ApiOperation({
    summary: 'Obter desafio (detalhes completos)',
    description: 'Retorna informações detalhadas de um desafio, incluindo dados da corporação. **Usuários:** Gestor, Avaliador.'
  })
  @ApiResponse({ status: 200, description: 'Detalhes completos do desafio retornados com sucesso.'})
  @ApiResponse({ status: 404, description: 'Desafio não encontrado.'})
  findOneWithDetails(@Param('id') id: string, @GetUser() user: any) {
    return this.desafiosService.findOne(id, true, user.corporacaoId)
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Atualizar desafio',
    description: 'Permite que gestores atualizem as informações de um desafio existente.'
  })
  @ApiResponse({ status: 200, description: 'Desafio atualizado com sucesso.'})
  @ApiResponse({ status: 404, description: 'Desafio não encontrado.'})
  update(@Param('id') id: string, @Body() dto: UpdateDesafioDto) {
    return this.desafiosService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Remover desafio',
    description: 'Permite que gestores removam um desafio do sistema.'
  })
  @ApiResponse({ status: 200, description: 'Desafio removido com sucesso.'})
  @ApiResponse({ status: 404, description: 'Desafio não encontrado.'})
  remove(@Param('id') id: string) {
    return this.desafiosService.remove(id);
  }
}
