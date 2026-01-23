import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSubmissionDto } from './dto/submission-create.dto';
import { FunnelStage } from '@prisma/client';

@Injectable()
export class SubmissionService {
  constructor(private prisma: PrismaService) {}

  async submit(dto: CreateSubmissionDto,userId:string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Cria a submissão pai
      const submission = await tx.submission.create({
        data: {
          formId: dto.formId,
          challengeId:dto.challengeId,
          userId
        },
      });

      // 2. Cria todas as respostas vinculadas
      const responsePromises = dto.answers.map((ans) =>
        tx.fieldResponse.create({
          data: {
            submissionId: submission.id,
            fieldId: ans.fieldId,
            value: ans.value,
          },
        })
      );

      await Promise.all(responsePromises);

      return submission;
    });
  }

  async getById(id: string) {
    return this.prisma.submission.findUnique({
    where: { id },
    include: {
      form: {
        select: { title: true } 
      },
      answers: {
        select: {
          id: true,
          value: true,
          fieldId: true,
          field: {
            select: { label: true, type: true } 
          }
        }
      }
    }
  });
  }

async findAllByForm(formId: string) {
    // Verificamos primeiro se o formulário existe
    const formExists = await this.prisma.form.findUnique({
      where: { id: formId }
    });

    if (!formExists) {
      throw new NotFoundException('Formulário não encontrado');
    }

    return this.prisma.submission.findMany({
      where: { formId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        formId: true,
        answers: {
          select: {
            value: true,
            fieldId: true,
            field: {
              select: { label: true }
            }
          }
        }
      }
    });
  }
  async findAllByChallenge(challengeId: string, stage?: FunnelStage) {
  // 1. Verificamos se o desafio existe
  const challengeExists = await this.prisma.challenge.findUnique({
    where: { id: challengeId }
  });

  if (!challengeExists) {
    throw new NotFoundException('Desafio não encontrado');
  }

  // 2. Buscamos as submissões filtradas pelo desafio
  return this.prisma.submission.findMany({
    where: { 
      challengeId,
      ...(stage && { form: { stage: stage } }),
     }, // Filtro principal alterado para challengeId
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      createdAt: true,
      formId: true,
      // Dados do formulário (para saber qual etapa está sendo listada)
      form: {
        select: {
          stage: true,
          title: true
        }
      },
      answers: {
        select: {
          value: true,
          fieldId: true,
          field: {
            select: { label: true }
          }
        }
      }
    }
  });
}
}