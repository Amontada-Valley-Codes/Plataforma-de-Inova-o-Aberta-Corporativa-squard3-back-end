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

  async findByFunnel(corporacaoId: string) {
    const desafios = await this.prisma.desafio.findMany({
      where: { corporacaoId },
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
  async getBoard(corporacaoId: string, limit?: number): Promise<Record<Funil, Desafio[]>> {

    // Objeto para armazenar o resultado final
    const funilStatus = Object.values(Funil);

    // Inicialize o objeto usando reduce para garantir TODAS as chaves
    const finalBoard: Record<Funil, Desafio[]> = funilStatus.reduce((acc, status) => {
      // Inicializa cada chave do Funil com um array vazio
      acc[status] = [];
      return acc;
    }, {} as Record<Funil, Desafio[]>);

    const takeValue = limit ? Number(limit) : undefined;

    // 🚨 A MUDANÇA: Itera sobre cada Funil e faz uma consulta por coluna.
    const promises = funilStatus.map(async (status) => {

      // 1. Defina as opções básicas (orderBy e where)
      const queryOptions: any = {
        where: { status: status, corporacaoId: corporacaoId, },
        orderBy: { dataDeInicio: 'asc' },
      };

      // 2. Adicione 'take' APENAS se houver um limite
      if (takeValue !== undefined) {
        // 🚨 CORREÇÃO 2: Atribua o número diretamente.
        queryOptions.take = takeValue;
      }
      // 3. Consulta ao Prisma
      const desafios = await this.prisma.desafio.findMany(queryOptions);

      finalBoard[status] = desafios;
    });
    // Aguarda todas as 5 consultas terminarem
    await Promise.all(promises);

    // Retorna o objeto final (que já tem todas as 5 chaves e seus arrays)
    return finalBoard;
  }

  async getPaginatedColumn(
    corporacaoId: string,
    status: Funil,
    limit: number = 10, // Default para o tamanho da sua página
    offset: number = 0, // Padrão é começar do item 0
  ): Promise<Desafio[]> {

    // 1. Configurar as opções de busca
    const takeValue = Number(limit);
    const skipValue = Number(offset);

    // 2. Consulta ao Prisma (Usando skip e take)
    const desafios = await this.prisma.desafio.findMany({
      where: {
        status: status,
        corporacaoId: corporacaoId,
      },
      orderBy: { dataDeInicio: 'asc' },
      take: takeValue, // Quantos itens
      skip: skipValue, // Pular X itens (o offset)
    });
    return desafios;
  }


  async updateStatus(corporacaoId: string, id: string, newStatus: Funil): Promise<Desafio> {
    const desafioAtualizado = await this.prisma.desafio.update({
      where: { id, corporacaoId },
      data: { status: newStatus },
    })

    return desafioAtualizado;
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
    const [startupsConectadas, totalCriados, concluidos, pendentes, publicos, privados] = await Promise.all([
      this.contarStartupsConectadas(corporacaoId),
      this.countTotalCriados(corporacaoId),
      this.countConcluidos(true, corporacaoId),
      this.countConcluidos(false, corporacaoId),
      this.countVisibilidade(Opcao.PUBLICO, corporacaoId),
      this.countVisibilidade(Opcao.RESTRITO, corporacaoId),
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
