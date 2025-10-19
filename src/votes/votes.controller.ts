import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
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
  @ApiOperation({ summary: 'Votar em um desafio' })
  @ApiBody({ type: CreateVoteDto, description: 'O ID do desafio'})
  @ApiResponse({ status: 201, description: 'Voto criado (ou já existente retornado).' })
  async create(@Body() data: CreateVoteDto, @GetUser() user: any) {
    return this.votesService.create(data, user.userId);
  }

  @Delete(':challengeId')
  @ApiOperation({ summary: 'Remover voto do usuário para um desafio' })
  @ApiParam({ name: 'challengeId', description: 'ID do desafio cujo voto do usuário será removido.', type: String, example: '6516d00632a8290f6b86022e' })
  @ApiResponse({ status: 200, description: 'Voto removido.' })
  remove(@Param('challengeId') challengeId: string, @GetUser() user: any) {
    return this.votesService.remove(challengeId, user.userId);
  }

  @Get(':challengeId/count')
  @ApiOperation({ summary: 'Contagem de votos de um desafio' })
  @ApiParam({ name: 'challengeId', description: 'ID do desafio para o qual a contagem de votos será retornada.', type: String, example: '6516d00632a8290f6b86022e' })

  @ApiResponse({ status: 200, description: 'Número de votos retornado.' })
  async count(@Param('challengeId') challengeId: string) {
    const total = await this.votesService.countVotesByChallenge(challengeId)
    return { challengeId, total }
  }
}
