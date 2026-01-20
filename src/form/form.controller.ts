import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FormService } from './form.service';
import { CreateFormDto } from './dto/form-create.dto';
import { FormListItemDto } from './dto/response/form-list-item.dto';
import { FormWithFieldsDto } from './dto/response/form-with-fields.dto';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@ApiTags('Forms')
@Controller('forms')
export class FormController {
  constructor(private readonly formService: FormService) {}

  // =============================
  // CRIAR FORMULÁRIO
  // =============================
  @Post()
  @ApiOperation({
    summary: 'Criar um novo formulário',
    description: 'Cria um formulário base que poderá conter campos dinâmicos',
  })
  @ApiBody({
    type: CreateFormDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Formulário criado com sucesso',
  })
  create(@Body() dto: CreateFormDto) {
    return this.formService.create(dto);
  }

  // =============================
  // LISTAR FORMULÁRIOS
  // =============================
  @Get()
  @ApiOperation({
    summary: 'Listar todos os formulários',
    description: 'Retorna todos os formulários cadastrados',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de formulários retornada com sucesso',
    type:[FormListItemDto]
  })
  async findAll() {
    return await this.formService.findAll();
  }

  // =============================
  // BUSCAR FORMULÁRIO POR ID
  // =============================
  @Get(':id')
  @ApiOperation({
    summary: 'Buscar formulário por ID',
    description: 'Retorna um formulário com seus campos',
  })
  @ApiParam({
    name: 'id',
    example: 'uuid-do-formulario',
    description: 'ID do formulário',
  })
  @ApiResponse({
    status: 200,
    description: 'Formulário encontrado com sucesso',
    type: [FormWithFieldsDto]
  })
  @ApiResponse({
    status: 404,
    description: 'Formulário não encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.formService.findOne(id);
  }

  // =============================
  // REMOVER FORMULÁRIO (SOFT DELETE)
  // =============================
  @Delete(':id')
  @ApiOperation({
    summary: 'Remover formulário',
    description:
      'Realiza soft delete do formulário e de todos os seus campos',
  })
  @ApiParam({
    name: 'id',
    example: 'uuid-do-formulario',
    description: 'ID do formulário',
  })
  @ApiResponse({
    status: 200,
    description: 'Formulário removido com sucesso',
  })
  @ApiResponse({
    status: 404,
    description: 'Formulário não encontrado',
  })
  remove(@Param('id') id: string) {
    return this.formService.remove(id);
  }
}
