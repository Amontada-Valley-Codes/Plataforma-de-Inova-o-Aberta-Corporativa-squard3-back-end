import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateSubmissionDto } from './dto/submission-create.dto';

@Injectable()
export class SubmissionService {
  constructor(private prisma: PrismaService) {}

  async submit(dto: CreateSubmissionDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Cria a submissão pai
      const submission = await tx.submission.create({
        data: {
          formId: dto.formId,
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
        form: { select: { title: true } },
        answers: {
          include: {
            field: { select: { label: true, type: true } }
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

    console.log("passou aqui")
    return this.prisma.submission.findMany({
      where: { formId },
      include: {
        answers: {
          select: {
            value:true,
            fieldId:true,
            field: {
              select: {
                label: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' } // Mais recentes primeiro
    });
  }
}