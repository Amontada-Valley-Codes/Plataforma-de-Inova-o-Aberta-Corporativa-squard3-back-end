import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFormDto } from './dto/form-create.dto';
import { FormListItemDto } from './dto/response/form-list-item.dto';
import { FormFieldDto, FormWithFieldsDto } from './dto/response/form-with-fields.dto';
import { FunnelStage } from '@prisma/client';

@Injectable()
export class FormService {
  constructor(private prisma: PrismaService) {}
async create(dto: CreateFormDto, userId:string, corporationId:string) {
    return this.prisma.form.create({
      data: {
        title: dto.title,
        description: dto.description,
        version: dto.version,
        stage:dto.stage,
        userId,
        corporationId
      },
    });
  }
  private formatDateBR(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR').format(date);
  }
  async findAll(corporationId:string): Promise<FormListItemDto[]> {
  const forms = await this.prisma.form.findMany({
    where: { deletedAt: null, corporationId },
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
    stage: form.stage,
    version: form.version,
    createdAt: this.formatDateBR(form.createdAt),
    fieldsCount: form._count.fields,
  }));
}

async findByStage(corporationId: string, stage: FunnelStage) {
  const form = await this.prisma.form.findMany({
    where: {
        corporationId,
        stage
    },
    include: {
      fields: {
        where: { deletedAt: null },
        orderBy: { order: 'asc' }
      }
    }
  });

  if (!form) {
    throw new NotFoundException(`Nenhum formulário configurado para a etapa ${stage}`);
  }

  return form;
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
