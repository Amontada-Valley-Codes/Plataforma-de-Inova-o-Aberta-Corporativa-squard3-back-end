import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStrategicObjectiveDto } from './dto/create-strategic-objective.dto';
import { UpdateStrategicObjectiveDto } from './dto/update-strategic-objective.dto';

@Injectable()
export class StrategicObjectiveService {
  constructor(private readonly prisma: PrismaService) { }


  async create(user, dto: CreateStrategicObjectiveDto) {

    return this.prisma.strategicObjective.create({
      data: {
        title: dto.title,
        corporationId: user.corporationId,
      },
    });
  }

  private formatDateBR(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR').format(date);
  }

  async findAll(user) {

    const objectives = await this.prisma.strategicObjective.findMany({
      where: { corporationId: user.corporationId, isActive: true },
      select: {
        id:true,
        title: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return objectives.map((objective) => ({
      id:objective.id,
      title: objective.title,
      createdAt: this.formatDateBR(objective.createdAt),
    }));
  }

  private async findOne(user, id: string) {

    const objective = await this.prisma.strategicObjective.findUnique({
      where: { id, corporationId: user.corporationId },
    });

    if (!objective) {
      throw new NotFoundException('Objetivo estratégico não encontrado');
    }

    return objective;
  }

  async update(user, id: string, dto: UpdateStrategicObjectiveDto) {

    await this.findOne(user, id);

    return this.prisma.strategicObjective.update({
      where: { id },
      data: dto,
    });
  }

  async disable(user, id: string) {

    await this.findOne(user, id);

    return this.prisma.strategicObjective.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
