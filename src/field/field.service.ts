import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateFieldDto } from './dto/field-create.dto';
import { UpdateFieldDto } from './dto/field-update.dto';

@Injectable()
export class FieldService {
  constructor(private prisma: PrismaService) {}

  async create(formId: string, dto: CreateFieldDto) {
    return this.prisma.formField.create({
      data: { ...dto, formId }
    });
  }

  async update(id: string, dto: UpdateFieldDto) {
    return this.prisma.formField.update({
      where: { id },
      data: dto
    });
  }

  async softDelete(id: string) {
    // Em vez de delete, fazemos um update no campo deletedAt
    return this.prisma.formField.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }
}