import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { ApiOperation, ApiResponse, ApiBody, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { GetUser } from 'src/decorators/user.decorator';
import { jwtAuthGuard } from 'src/auth/jwt.guard';
import { plainToInstance } from 'class-transformer';
import { CommentResponseDto } from './dto/comment-reponse.dto';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um comentário em um desafio' })
  @ApiBody({ type: CreateCommentDto, description: 'Dados necessários para criar um novo comentário' })
  @ApiResponse({ status: 201, description: 'Comentário criado com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  async create(@Body() dto: CreateCommentDto, @GetUser() user: any) {
    return this.commentsService.create(dto, user.userId)
  }

  @Get('challenge/:challengeId')
  @ApiOperation({ summary: 'Listar comentários de um desafio' })
  @ApiParam({ 
    name: 'challengeId', 
    description: 'ID do desafio cujos comentários devem ser listados',
    type: String,
    example: 'a1b2c3d4e5f6g7h8i9j0k1l2'
  })
  @ApiResponse({ status: 200, description: 'Lista de comentários retornada'})
  async findAllBy(@Param('challengeId') challengeId: string) {
    const comment = await this.commentsService.findAllByChallenge(challengeId);
    return plainToInstance(CommentResponseDto, comment, {
      excludeExtraneousValues: true
    })
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um comentário pelo ID' })
  @ApiParam({ name: 'id', description: 'ID do comentário a ser buscado', type: String, example: 'b2c3d4e5f6g7h8i9j0k1l2a1' })
  @ApiResponse({ status: 200, description: 'Comentário encontrado', })
  @ApiResponse({ status: 404, description: 'Comentário não encontrado' })
  async findOne(@Param('id') id: string) {
    const comment = await this.commentsService.findOne(id);
    return plainToInstance(CommentResponseDto, comment, {
      excludeExtraneousValues: true
    })
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um comentário (somente autor)' })
  @ApiParam({ name: 'id', description: 'ID do comentário a ser atualizado', type: String, example: 'b2c3d4e5f6g7h8i9j0k1l2a1' })
  @ApiBody({ type: UpdateCommentDto, description: 'Dados opcionais para atualização do comentário' })
  @ApiResponse({ status: 200, description: 'Comentário atualizado' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Proibido (Usuário não é o autor)' })
  @ApiResponse({ status: 404, description: 'Comentário não encontrado' })
  async update(@Param('id') id: string, @Body() dto: UpdateCommentDto, @GetUser() user: any) {
    return this.commentsService.update(id, dto, user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover um comentário (somente autor)' })
  @ApiParam({ name: 'id', description: 'ID do comentário a ser removido', type: String, example: 'b2c3d4e5f6g7h8i9j0k1l2a1' })
  @ApiResponse({ status: 200, description: 'Comentário removido' })
  @ApiResponse({ status: 401, description: 'Não autorizado' })
  @ApiResponse({ status: 403, description: 'Proibido (Usuário não é o autor)' })
  @ApiResponse({ status: 404, description: 'Comentário não encontrado' })
  async remove(@Param('id') id: string, @GetUser() user: any) {
    return this.commentsService.remove(id, user.userId);
  }
}