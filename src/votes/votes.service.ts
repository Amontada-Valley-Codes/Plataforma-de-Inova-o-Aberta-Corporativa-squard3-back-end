import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateVoteDto } from './dto/create-vote.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Vote } from '@prisma/client';

@Injectable()
export class VotesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateVoteDto, userId: string): Promise<Vote> {
    const { commentId } = data

    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId }
    })
    if(!comment) throw new NotFoundException('Desafio não encontrado')

    const existingVote = await this.prisma.vote.findUnique({
      where: { userId_commentId: { userId, commentId } },
    })
    if (existingVote) throw new ConflictException('Usuário já votou neste desafio')

    return this.prisma.vote.create({
      data: { userId, commentId },
    })
  }

  async hasUserVoted(userId: string, commentId: string): Promise<boolean> {
    const vote = await this.prisma.vote.findUnique({
      where: {
        userId_commentId: {
          userId: userId,
          commentId: commentId,
        },
      },
      select: {
        id: true,
      },
    });
    
    return !!vote;
}

  async remove(commentId: string, userId: string): Promise<Vote> {
    const vote = await this.prisma.vote.findUnique({
      where: { userId_commentId: { userId, commentId } },
    })

    if (!vote) throw new NotFoundException('Voto não encontrado')

    return this.prisma.vote.delete({
      where: { id: vote.id },
    })
  }

  async countVotesByChallenge(commentId: string): Promise<number> {
    return this.prisma.vote.count({
      where: { commentId },
    })
  }
}
