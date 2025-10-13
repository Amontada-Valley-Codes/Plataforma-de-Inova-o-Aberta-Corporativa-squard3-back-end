import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um comentário em um desafio' })
  @ApiResponse({ status: 201, description: 'Comentário criado com sucesso' })
  async create(@Body() dto: CreateCommentDto, @Req() req) {
    return this.commentsService.create(dto, req.user.id)
  }

  @Get('challenge/:challengeId')
  @ApiOperation({ summary: 'Listar comentários de um desafio' })
  @ApiResponse({ status: 200, description: 'Lista de comentários retornada' })
  async findAllBy(@Param('challengeId') challengeId: string) {
    return this.commentsService.findAllByChallenge(challengeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar um comentário pelo ID' })
  @ApiResponse({ status: 200, description: 'Comentário encontrado' })
  @ApiResponse({ status: 404, description: 'Comentário não encontrado' })
  async findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um comentário (somente autor)' })
  @ApiResponse({ status: 200, description: 'Comentário atualizado' })
  async update(@Param('id') id: string, @Body() dto: UpdateCommentDto, @Req() req) {
    return this.commentsService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover um comentário (somente autor)' })
  @ApiResponse({ status: 200, description: 'Comentário removido' })
  async remove(@Param('id') id: string, @Req() req) {
    return this.commentsService.remove(id, req.user.id);
  }
}
