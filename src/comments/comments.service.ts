import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Comment } from '@prisma/client';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateCommentDto, userId: string): Promise<Comment> {
    const { content, challengeId } = dto

    const challenge = await this.prisma.challenge.findUnique({
      where: { id: challengeId },
    })
    if (!challenge) throw new NotFoundException('Challenge não encontrado')

    return this.prisma.comment.create({
      data: {
        content,
        userId,
        challengeId,
      },
    })
  }

  async findAllByChallenge(challengeId: string): Promise<Comment[]> {
    return this.prisma.comment.findMany({
      where: { challengeId },
      include: {
        user: {
          select: {
            name: true,
            role:true
          },
        },
        _count: {
          select: { votes: true }
        }
      },
      orderBy: { createdAt: "desc" }
    })
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({ 
    where: { id },
      include: {
        user: {
          select: {
            name: true,
            role:true
          },
        },
         _count: {
          select: { votes: true }
        }
      },
    })
    if (!comment) throw new NotFoundException('Comentário não encontrado')

    return comment
  }

  async update(id: string, dto: UpdateCommentDto, userId: string): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({ where: { id } })
    if (!comment) throw new NotFoundException('Comentário não encontrado')
    if (comment.userId !== userId) throw new Error('Você não tem permissão para atualizar esse comentário')

    return this.prisma.comment.update({
      where: { id },
      data: dto,
    })
  }

  async remove(id: string, userId: string): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({ where: { id } })
    if (!comment) throw new NotFoundException('Comentário não encontrado')
    if (comment.userId !== userId) throw new Error('Você não tem permissão para remover esse comentário')

    return this.prisma.comment.delete({ where: { id } })
  }
}
