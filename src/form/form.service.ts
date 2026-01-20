import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFormDto } from './dto/form-create.dto';
import { FormListItemDto } from './dto/response/form-list-item.dto';
import { FormFieldDto, FormWithFieldsDto } from './dto/response/form-with-fields.dto';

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
  async findAll(): Promise<FormListItemDto[]> {
  const forms = await this.prisma.form.findMany({
    where: { deletedAt: null },
    include: {
      _count: {
        select: { fields: { where: { deletedAt: null } } },
      },
    },
  });

  return forms.map((form): FormListItemDto => ({
    id: form.id,
    title: form.title,
    description: form.description,
    version: form.version,
    createdAt: this.formatDateBR(form.createdAt),
    fieldsCount: form._count.fields,
  }));
}

  async findOne(id: string): Promise<FormWithFieldsDto> {
  const form = await this.prisma.form.findUnique({
    where: { id, deletedAt: null },
    include: {
      fields: {
        where: { deletedAt: null },
        orderBy: { order: 'asc' }
      }
    }
  });

  if (!form) throw new NotFoundException();

  // Mapeamento para limpar a resposta
  return {
    id: form.id,
    title: form.title,
    description: form.description,
    version: form.version,
    createdAt: this.formatDateBR(form.createdAt),
    fields: form.fields.map(field => ({
      id: field.id,
      label: field.label,
      type: field.type,
      placeholder: field.placeholder,
      required: field.required,
      order: field.order,
      options: field.options, // Aqui vem o seu array ["Opção A", "Opção B"]
    }))
  };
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
