import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpStatus } from '@nestjs/common';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { jwtAuthGuard } from 'src/auth/jwt.guard';

@ApiBearerAuth()
@UseGuards(jwtAuthGuard)
@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @ApiOperation({ summary: 'Votar em um comentário' })
  @ApiBody({ type: CreateVoteDto })
  @ApiResponse({ status: 201, description: 'Voto criado (ou já existente retornado).' })
  async create(@Body() data: CreateVoteDto, @GetUser() user: any) {
    return this.votesService.create(data, user.userId);
  }

  @Delete(':commentId')
  @ApiOperation({ summary: 'Remover voto do usuário para um comentário' })
  @ApiParam({ name: 'commentId', description: 'ID do comentario cujo voto do usuário será removido.', type: String, example: '6516d00632a8290f6b86022e' })
  @ApiResponse({ status: 200, description: 'Voto removido.' })
  remove(@Param('commentId') commentId: string, @GetUser() user: any) {
    return this.votesService.remove(commentId, user.userId);
  }

  @Get(':commentId/count')
  @ApiOperation({ summary: 'Contagem de votos de um comentário' })
  @ApiParam({ name: 'commentId', description: 'ID do comentário para o qual a contagem de votos será retornada.', type: String, example: '6516d00632a8290f6b86022e' })
  @ApiResponse({ status: 200, description: 'Número de votos retornado.' })
  async count(@Param('commentId') commentId: string) {
    const total = await this.votesService.countVotesByChallenge(commentId)
    return { commentId, total }
  }

  @Get(':commentId/voted')
  @ApiOperation({ summary: 'Verifica o status de voto do usuário em um comentário.' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Retorna TRUE se o usuário votou, FALSE caso contrário.',
    schema: {
        example: { hasVoted: true } 
    }
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token JWT ausente ou inválido.' })
  @ApiParam({ 
    name: 'commentId', 
    description: 'O ID único do comentário a ser verificado.', 
    type: 'string', 
    example: 'a1b2c3d4-e5f6-g7h8-i9j0-k1l2m3n4o5p6' 
  })
  async getVoteStatusSimple(
    @Param('commentId') commentId: string,
    @GetUser() user: any,
  ): Promise<{ hasVoted: boolean }> {

    const hasVoted = await this.votesService.hasUserVoted(user.userId, commentId);

    return { hasVoted }; 
  }
}
