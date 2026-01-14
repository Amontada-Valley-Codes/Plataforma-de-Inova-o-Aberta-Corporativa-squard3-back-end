import { Controller, Get, Post, Patch, Param, Body, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { StrategicObjectiveService } from './strategic-objective.service';
import { CreateStrategicObjectiveDto } from './dto/create-strategic-objective.dto';
import { UpdateStrategicObjectiveDto } from './dto/update-strategic-objective.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { OrganizerGuard } from 'src/auth/guards/organizer.guard';
import { StrategicObjectiveResponseDto } from './dto/strategic-objective-response.dto';

@ApiTags('Strategic Objectives')
@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('strategic-objectives')
export class StrategicObjectiveController {
  constructor(private readonly service: StrategicObjectiveService) { }

  @Post()
  @UseGuards(OrganizerGuard)
  @ApiOperation({
    summary: 'Criar objetivo estratégico',
    description: 'Cria um novo objetivo estratégico para a corporação do usuário.',
  })
  @ApiResponse({
    status: 201,
    description: 'Objetivo estratégico criado com sucesso.',
  })
  @ApiResponse({
    status: 403,
    description: 'Usuário não autorizado ou sem permissão.',
  })
  create(@GetUser() user, @Body() dto: CreateStrategicObjectiveDto) {
    return this.service.create(user, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar objetivos estratégicos',
    description: 'Lista todos os objetivos estratégicos da corporação do usuário.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de objetivos estratégicos.',
    type: StrategicObjectiveResponseDto
  })
  findAll(@GetUser() user) {
    return this.service.findAll(user);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Atualizar objetivo estratégico',
    description: 'Atualiza os dados de um objetivo estratégico existente.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do objetivo estratégico',
    example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
  })
  @ApiResponse({
    status: 200,
    description: 'Objetivo estratégico atualizado com sucesso.',
  })
  @ApiResponse({
    status: 404,
    description: 'Objetivo estratégico não encontrado.',
  })
  update(
    @GetUser() user,
    @Param('id') id: string,
    @Body() dto: UpdateStrategicObjectiveDto,
  ) {
    return this.service.update(user, id, dto);
  }

  /**
   * Soft delete
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Deletar um objetivo estratégico',
    description:
      'Realiza a desativação (soft delete) de um objetivo estratégico.',
  })
  @ApiParam({
    name: 'id',
    description: 'ID do objetivo estratégico',
    example: 'd290f1ee-6c54-4b01-90e6-d701748f0851',
  })
  @ApiResponse({
    status: 200,
    description: 'Objetivo estratégico desativado com sucesso.',
  })
  @ApiResponse({
    status: 404,
    description: 'Objetivo estratégico não encontrado.',
  })
  disable(@GetUser() user, @Param('id') id: string) {
    return this.service.disable(user, id);
  }
}
