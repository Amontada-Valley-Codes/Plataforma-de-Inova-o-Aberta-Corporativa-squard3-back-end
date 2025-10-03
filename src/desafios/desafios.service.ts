import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDesafioDto } from './dto/create-desafio.dto';
import { UpdateDesafioDto } from './dto/update-desafio.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Desafio, Opcao, Funil } from '@prisma/client';

@Injectable()
export class DesafiosService {
  constructor(private prisma: PrismaService) { }

  async create(data: CreateDesafioDto, corporacaoId: string) {

    return await this.prisma.desafio.create({
      data: {
        ...data,
        corporacaoId
      }
    })
  }

  async findAllByEnterprise(corporacaoId: string) {
    return await this.prisma.desafio.findMany({
      where: { corporacaoId },
      orderBy: { dataDeFim: 'asc' },
    })
  }

  async findByFunnel() {
    const desafios = await this.prisma.desafio.findMany({
      include: {
        _count: {
          select: { comments: true, votes: true }
        }
      }
    })

    return desafios.reduce((acc, desafio) => {
      if (!acc[desafio.status]) acc[desafio.status] = []
      acc[desafio.status].push(desafio)
      return acc
    }, {})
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
          select: { nomeLegal: true },
        }
      },
      orderBy: { dataDeFim: 'asc' },
    })
  }

  async findOne(id: string, details: boolean, corporacaoId: string): Promise<Desafio | null> {
    const desafio = await this.prisma.desafio.findUnique({
      where: { id, corporacaoId },
      include: details ? {
        corporacao: {
          select: {
            id: true,
            nomeLegal: true,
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
  async contarStartupsConectadas(corporacaoId: string) {
    const conexoes = await this.prisma.conexao.findMany({
      where: { desafio: { corporacaoId } },
      select: { startupId: true },
    });

    const totalStartups = new Set(conexoes.map(c => c.startupId)).size;
    return totalStartups;

  }

  async countTotalCriados(corporacaoId: string): Promise<number> {
    return this.prisma.desafio.count({
      where: { corporacaoId },
    });
  }

  async countConcluidos(isConcluido: Boolean, corporacaoId: string): Promise<number> {
    if (isConcluido) {
      return this.prisma.desafio.count({
        where: {
          corporacaoId,
          status: Funil.EXPERIMENTACAO,
        },
      });
    } else {
      return this.prisma.desafio.count({
        where: {
          corporacaoId,
          status: {
            not: Funil.EXPERIMENTACAO,
          },
        },
      });
    }
  }

  async countVisibilidade(status: Opcao, corporacaoId: string) {
    if (status == Opcao.PUBLICO) {
      return this.prisma.desafio.count({
        where: {
          corporacaoId,
          publicar: Opcao.PUBLICO,
        },
      });
    } else {
      return this.prisma.desafio.count({
        where: {
          corporacaoId,
          publicar: Opcao.RESTRITO,
        },
      });
    }
  }

  async getEstatisticasDesafios(corporacaoId: string) {
    const [startupsConectadas,totalCriados, concluidos, pendentes, publicos, privados] = await Promise.all([
      this.contarStartupsConectadas(corporacaoId),
      this.countTotalCriados(corporacaoId),
      this.countConcluidos(true,corporacaoId),
      this.countConcluidos(false,corporacaoId),
      this.countVisibilidade(Opcao.PUBLICO,corporacaoId),
      this.countVisibilidade(Opcao.RESTRITO,corporacaoId),
    ]);

    return {
      startupsConectadas,
      totalCriados,
      concluidos,
      pendentes,
      publicos,
      privados,
    };
  }
}
