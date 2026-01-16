import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFormDto } from './dto/form-create.dto';

@Injectable()
export class FormService {
  constructor(private prisma: PrismaService) {}
async create(dto: CreateFormDto) {
    return this.prisma.form.create({
      data: {
        title: dto.title,
        description: dto.description,
        version: dto.version
      },
    });
  }
  private formatDateBR(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR').format(date);
  }
  async findAll() {
    const forms = await this.prisma.form.findMany({
        where: { deletedAt: null },
        include: { _count: { select: { fields: { where: { deletedAt: null } } } } }
    });

    return forms.map(form => ({
        ...form,
        createdAt: this.formatDateBR(form.createdAt),
        })
    )
  }

  async findOne(id: string) {
    return this.prisma.form.findUnique({
      where: { id },
      include: {
        fields: {
          where: { deletedAt: null }, // Regra do Soft Delete
          orderBy: { order: 'asc' }
        }
      }
    });
  }

  async remove(id: string) {
  return this.prisma.form.update({
    where: { id },
    data: { 
      deletedAt: new Date(),
      // Opcional: marcar todos os campos como deletados também
      fields: {
        updateMany: {
          where: { deletedAt: null },
          data: { deletedAt: new Date() }
        }
      }
    },
  });
}
}
