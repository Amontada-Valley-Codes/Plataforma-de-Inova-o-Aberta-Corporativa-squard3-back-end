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

  async findAllPublics() {
    return this.prisma.desafio.findMany({
      where: { publicar: Opcao.PUBLICO },
      select: {
        id: true,
        nome: true,
        tema: true,
        dataDeFim: true,
        corporacao: {
          select: { nome: true },
        }
      },
      orderBy: { dataDeFim: 'asc' },
    })
  }

  async findOne(id: string, details = false): Promise<Desafio | null> {
    const desafio = await this.prisma.desafio.findUnique({
      where: { id },
      include: details ? {
        corporacao: {
          select: {
            id: true,
            nome: true,
            cnpj: true,
            usuarios: {
              select: {
                id: true,
                nome: true,
                email: true,
                role: true,
              }
            }
          }
        }
      }
        : undefined
    })

    if (!desafio) throw new NotFoundException(`Desafio ID ${id} não encontrado`)

    return desafio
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
