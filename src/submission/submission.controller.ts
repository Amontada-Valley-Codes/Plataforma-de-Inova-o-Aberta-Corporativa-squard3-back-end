import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SubmissionService } from './submission.service';
import { FormService } from 'src/form/form.service';
import { CreateSubmissionDto } from './dto/submission-create.dto';
import { SubmissionDetailResponseDto } from './dto/response/submission-detail-response.dto';
import { FormSubmissionsResponseDto } from './dto/response/submission-form-reponse.dto';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@ApiTags('Submissions')
@Controller('submissions')
export class SubmissionController {
  constructor(
    private readonly submissionService: SubmissionService,
  ) {}

  // =============================
  // ENVIAR SUBMISSÃO
  // =============================
  @Post()
  @ApiOperation({
    summary: 'Enviar respostas de um formulário',
    description:
      'Registra uma nova submissão (formulário preenchido pelo usuário)',
  })
  @ApiBody({
    type: CreateSubmissionDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Submissão criada com sucesso',
  })
  async create(@Body() dto: CreateSubmissionDto) {
    return this.submissionService.submit(dto);
  }

  // =============================
  // DETALHE DA SUBMISSÃO
  // =============================
  @Get(':id')
  @ApiOperation({
    summary: 'Buscar submissão por ID',
    description:
      'Retorna os dados completos de um formulário preenchido',
  })
  @ApiParam({
    name: 'id',
    example: 'uuid-da-submissao',
    description: 'ID da submissão',
  })
  @ApiResponse({
    status: 200,
    description: 'Submissão encontrada com sucesso',
    type: SubmissionDetailResponseDto
  })
  @ApiResponse({
    status: 404,
    description: 'Submissão não encontrada',
  })
  async getDetail(@Param('id') id: string) {
    return this.submissionService.getById(id);
  }

@Get('forms/:formId')
@ApiOperation({
  summary: 'Listar submissões de um formulário',
  description:
    'Retorna todas as submissões (respostas) associadas a um formulário específico',
})
@ApiParam({
  name: 'formId',
  example: 'uuid-do-formulario',
  description: 'ID do formulário',
})
@ApiResponse({
  status: 200,
  description: 'Lista de submissões retornada com sucesso',
  type: [FormSubmissionsResponseDto]
})
@ApiResponse({
  status: 404,
  description: 'Formulário não encontrado ou sem submissões',
})
async findAllByForm(@Param('formId') formId: string) {
  return this.submissionService.findAllByForm(formId);
}
}
