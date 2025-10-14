import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateVoteDto } from './dto/create-vote.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Vote } from '@prisma/client';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateVoteDto, userId: string): Promise<Vote> {
    const { challengeId } = data

    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId }
    })
    if(!challenge) throw new NotFoundException('Desafio não encontrado')

    const existingVote = await this.prisma.vote.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    })
    if (existingVote) throw new ConflictException('Usuário já votou neste desafio')

    return this.prisma.vote.create({
      data: { userId, challengeId },
    })
  }

  async remove(challengeId: string, userId: string): Promise<Vote> {
    const vote = await this.prisma.vote.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    })

    if (!vote) throw new NotFoundException('Voto não encontrado')

    return this.prisma.vote.delete({
      where: { id: vote.id },
    })
  }

  async countVotesByChallenge(challengeId: string): Promise<number> {
    return this.prisma.vote.count({
      where: { challengeId },
    })
  }
}
