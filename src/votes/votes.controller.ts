import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { VotesService } from './votes.service';
import { CreateVoteDto } from './dto/create-vote.dto';
import { GetUser } from 'src/decorators/user.decorator';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @ApiOperation({ summary: 'Votar em um desafio' })
  @ApiResponse({ status: 201, description: 'Voto criado (ou já existente retornado).' })
  async create(@Body() data: CreateVoteDto, @GetUser() user: any) {
    return this.votesService.create(data, user.sub);
  }

  @Delete(':challengeId')
  @ApiOperation({ summary: 'Remover voto do usuário para um desafio' })
  @ApiResponse({ status: 200, description: 'Voto removido.' })
  remove(@Param('challengeId') challengeId: string, @GetUser() user: any) {
    return this.votesService.remove(challengeId, user.sub);
  }

  @Get(':challengeId/count')
  @ApiOperation({ summary: 'Contagem de votos de um desafio' })
  @ApiResponse({ status: 200, description: 'Número de votos retornado.' })
  async count(@Param('challengeId') challengeId: string) {
    const total = await this.votesService.countVotesByChallenge(challengeId)
    return { challengeId, total }
  }
}
