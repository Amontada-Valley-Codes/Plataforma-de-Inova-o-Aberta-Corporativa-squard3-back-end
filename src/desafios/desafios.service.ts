import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Desafio, Opcao } from '@prisma/client';

@Injectable()
export class DesafiosService {
  constructor(private prisma: PrismaService) { }

  async create(data: CreateDesafioDto) {
    const corp = await this.prisma.desafio.findUnique({
      where: { id: data.corporacaoId },
    })
    if (!corp) throw new NotFoundException(`Corporação ID ${data.corporacaoId} não encontrada`)

    return await this.prisma.desafio.create({ data })
  }

  async findAllByEnterprise(corporacaoId: string) {
    return await this.prisma.desafio.findMany({
      where: { corporacaoId },
      orderBy: { dataDeFim: 'asc' },
    })
  }

  async findOne(id: string) {
    return await this.prisma.desafio.findUnique({
      where: {id},
    })
  }

  async update(id: string, data: UpdateDesafioDto) {
    try {
      return await this.prisma.desafio.update({
        where: { id },
        data,
      })
    } catch {
      throw new NotFoundException(`Desafio com ID: ${id} não encontrado`)
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.desafio.delete({ where: { id } })
    } catch {
      throw new NotFoundException(`Desafio com ID ${id} não encontrado`)
    }
  }
}
