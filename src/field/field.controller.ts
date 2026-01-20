import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FieldService } from './field.service';
import { CreateFieldDto } from './dto/field-create.dto';
import { UpdateFieldDto } from './dto/field-update.dto';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@ApiTags('Fields')
@Controller('forms')
export class FieldController {
  constructor(private readonly fieldService: FieldService) {}

  // =============================
  // ADICIONAR CAMPO AO FORMULÁRIO
  // =============================
  @Post(':id/fields')
  @ApiOperation({
    summary: 'Adicionar campo a um formulário',
    description: 'Cria um novo campo vinculado a um formulário',
  })
  @ApiParam({
    name: 'id',
    example: 'uuid-do-formulario',
    description: 'ID do formulário',
  })
  @ApiBody({
    type: CreateFieldDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Campo criado com sucesso',
  })
  addField(@Param('id') formId: string, @Body() dto: CreateFieldDto) {
    return this.fieldService.create(formId, dto);
  }

  // =============================
  // ATUALIZAR CAMPO
  // =============================
  @Patch('fields/:fieldId')
  @ApiOperation({
    summary: 'Editar campo do formulário',
    description: 'Atualiza propriedades de um campo existente',
  })
  @ApiParam({
    name: 'fieldId',
    example: 'uuid-do-campo',
    description: 'ID do campo',
  })
  @ApiBody({
    type: UpdateFieldDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Campo atualizado com sucesso',
  })
  updateField(@Param('fieldId') id: string, @Body() dto: UpdateFieldDto) {
    return this.fieldService.update(id, dto);
  }

  // =============================
  // REMOÇÃO LÓGICA DO CAMPO
  // =============================
  @Delete('fields/:fieldId')
  @ApiOperation({
    summary: 'Remover campo do formulário',
    description: 'Realiza soft delete do campo (não remove fisicamente)',
  })
  @ApiParam({
    name: 'fieldId',
    example: 'uuid-do-campo',
    description: 'ID do campo',
  })
  @ApiResponse({
    status: 200,
    description: 'Campo removido com sucesso',
  })
  softDelete(@Param('fieldId') id: string) {
    return this.fieldService.softDelete(id);
  }
}
