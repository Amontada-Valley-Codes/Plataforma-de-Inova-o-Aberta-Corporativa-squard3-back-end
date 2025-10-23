import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Challenge, PublishOption, FunnelStage } from '@prisma/client';

@Injectable()
export class ChallengesService {
  constructor(private prisma: PrismaService) { }

  async create(data: CreateChallengeDto, corporationId: string,userId:string) {

    return await this.prisma.challenge.create({
      data: {
        name: data.name,
        startDate: new Date(`${data.startDate}T00:00:00.000Z`),
        endDate: new Date(`${data.endDate}T00:00:00.000Z`),
        sector: data.sector,
        description: data.description,
        publishOption: data.publishOption,
        corporationId,
        userId
      }
    })
  }
  async findChallengesPaginated(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const take = limit;

    const challengesPagined = await this.prisma.challenge.findMany({
      skip: skip,
      take: take,
      select: {
        id: true,
        name: true,
        sector: true,
        status: true,
        startDate: true,
        _count: {
          select: {
            pocs: true,
          },
        },
      },
    });
    
    const totalChallenges = await this.prisma.challenge.count();
    const totalPages = Math.ceil(totalChallenges / limit);

    return {
      data: challengesPagined,
      meta: {
        totalItems: totalChallenges,
        currentPage: page,
        limit: limit,
        totalPages: totalPages,
      }
    }
  }
  async findAllByEnterprise(corporationId: string) {
    return await this.prisma.challenge.findMany({
      where: { corporationId },
      orderBy: { endDate: 'asc' },
      include:{
        corporation:{
          select:{
            tradingName:true,
            logo:true
          }
        }
      }
    })
  }
async findChallengesPaginatedByEnterprise(page: number, limit: number,corporationId:string) {
    const skip = (page - 1) * limit;
    const take = limit;

    const challengesPagined = await this.prisma.challenge.findMany({
      where:{corporationId},
      skip: skip,
      take: take,
      select: {
        id: true,
        name: true,
        sector: true,
        status: true,
        startDate: true,
        _count: {
          select: {
            pocs: true,
          },
        },
      },
    });

    const totalChallenges = await this.prisma.challenge.count({where:{corporationId}});
    const totalPages = Math.ceil(totalChallenges / limit);

  return {
      data: challengesPagined,
      meta: {
        totalItems: totalChallenges,
        currentPage: page,
        limit: limit,
        totalPages: totalPages,
      }
    }
  }
  async findByFunnel(corporationId: string) {
    const challenges = await this.prisma.challenge.findMany({
      where: { corporationId },
      include: {
        _count: {
          select: { comments: true, votes: true }
        }
      }
    })

    return challenges.reduce((acc, challenge) => {
      if (!acc[challenge.status]) acc[challenge.status] = []
      acc[challenge.status].push(challenge)
      return acc
    }, {})
  }
  async getBoard(corporationId: string, limit?: number): Promise<Record<FunnelStage, Challenge[]>> {

    // Objeto para armazenar o resultado final
    const funilStatus = Object.values(FunnelStage);

    // Inicialize o objeto usando reduce para garantir TODAS as chaves
    const finalBoard: Record<FunnelStage, Challenge[]> = funilStatus.reduce((acc, status) => {
      // Inicializa cada chave do FunnelStage com um array vazio
      acc[status] = [];
      return acc;
    }, {} as Record<FunnelStage, Challenge[]>);

    const takeValue = limit ? Number(limit) : undefined;

    // 🚨 A MUDANÇA: Itera sobre cada FunnelStage e faz uma consulta por coluna.
    const promises = funilStatus.map(async (status) => {

      // 1. Defina as opções básicas (orderBy e where)
      const queryOptions: any = {
        where: { status: status, corporationId: corporationId, },
        orderBy: { startDate: 'asc' },
      };

      // 2. Adicione 'take' APENAS se houver um limite
      if (takeValue !== undefined) {
        // 🚨 CORREÇÃO 2: Atribua o número diretamente.
        queryOptions.take = takeValue;
      }
      // 3. Consulta ao Prisma
      const challenges = await this.prisma.challenge.findMany(queryOptions);

      finalBoard[status] = challenges;
    });
    // Aguarda todas as 5 consultas terminarem
    await Promise.all(promises);

    // Retorna o objeto final (que já tem todas as 5 chaves e seus arrays)
    return finalBoard;
  }

  async getPaginatedColumn(
    corporationId: string,
    status: FunnelStage,
    limit: number = 10, // Default para o tamanho da sua página
    offset: number = 0, // Padrão é começar do item 0
  ): Promise<Challenge[]> {

    // 1. Configurar as opções de busca
    const takeValue = Number(limit);
    const skipValue = Number(offset);

    // 2. Consulta ao Prisma (Usando skip e take)
    const challenges = await this.prisma.challenge.findMany({
      where: {
        status: status,
        corporationId: corporationId,
      },
      orderBy: { startDate: 'asc' },
      take: takeValue, // Quantos itens
      skip: skipValue, // Pular X itens (o offset)
    });
    return challenges;
  }


  async updateStatus(corporationId: string, id: string, newStatus: FunnelStage): Promise<Challenge> {
    const challengeAtualizado = await this.prisma.challenge.update({
      where: { id, corporationId },
      data: { status: newStatus },
    })

    return challengeAtualizado;
  }
  
  async findAllPublics() {
  const challenges = await this.prisma.challenge.findMany({
    where: { 
      publishOption: PublishOption.PUBLIC 
    },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      sector: true,
      description: true,
      status: true,
      corporationId: true,
      corporation: { 
        select: {
          tradingName: true,
          logo: true,        },
      },
    },
    orderBy: { 
      endDate: 'asc' 
    },
  });
    
  return challenges.map(challenge => {
    const logoArray = challenge.corporation.logo as unknown as { url: string, public_id: string }[];
    const logoUrl = (Array.isArray(logoArray) && logoArray.length > 0) 
        ? logoArray[0].url
        : null;
    const logoPublicId = (Array.isArray(logoArray) && logoArray.length > 0) 
        ? logoArray[0].url
        : null;
    return {
      ...challenge, 
      corporation: {
        ...challenge.corporation, 
        logo: [
          {
            url:logoUrl,
            public_id:logoPublicId
          }
        ],
      },
    };
  });
}
  async findOne(id: string, details: boolean, corporationId: string): Promise<Challenge | null> {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id, corporationId },
      include: details ? {
        corporation: {
          select: {
            id: true,
            legalName: true,
            cnpj: true,
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              }
            }
          }
        }
      }
        : undefined
    })

    if (!challenge) throw new NotFoundException(`Challenge ID ${id} não encontrado`)

    return challenge
  }

  async update(id: string, data: UpdateChallengeDto) {
    try {
      const findById = await this.prisma.challenge.findUnique({
        where: { id }
      })
      if (!findById) throw new NotFoundException(`Challenge com ID: ${id} não encontrado`)

      return await this.prisma.challenge.update({
        where: { id },
        data: {
          ...data,
          ...(data.startDate && {
            startDate: new Date(`${data.startDate}T00:00:00.000Z`),
          }),
          ...(data.endDate && {
            endDate: new Date(`${data.endDate}T00:00:00.000Z`),
          }),
        },
      });
    } catch (error) {

      console.log(error)
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.challenge.delete({ where: { id } })
    } catch {
      throw new NotFoundException(`Challenge com ID ${id} não encontrado`)
    }
  }
  async contarStartupsConectadas(corporationId: string) {
    const conexoes = await this.prisma.connection.findMany({
      where: { challenge: { corporationId } },
      select: { startupId: true },
    });

    const totalStartups = new Set(conexoes.map(c => c.startupId)).size;
    return totalStartups;

  }

  async countTotalCriados(corporationId: string): Promise<number> {
    return this.prisma.challenge.count({
      where: { corporationId },
    });
  }

  async countConcluidos(isConcluido: Boolean, corporationId: string): Promise<number> {
    if (isConcluido) {
      return this.prisma.challenge.count({
        where: {
          corporationId,
          status: FunnelStage.EXPERIMENTATION,
        },
      });
    } else {
      return this.prisma.challenge.count({
        where: {
          corporationId,
          status: {
            not: FunnelStage.EXPERIMENTATION,
          },
        },
      });
    }
  }

  async countVisibilidade(status: PublishOption, corporationId: string) {
    if (status == PublishOption.PUBLIC) {
      return this.prisma.challenge.count({
        where: {
          corporationId,
          publishOption: PublishOption.PUBLIC,
        },
      });
    } else {
      return this.prisma.challenge.count({
        where: {
          corporationId,
          publishOption: PublishOption.RESTRICTED,
        },
      });
    }
  }

  async getEstatisticasChallenges(corporationId: string) {
    const [startupsConectadas, totalCriados, concluidos, pendentes, publicos, privados] = await Promise.all([
      this.contarStartupsConectadas(corporationId),
      this.countTotalCriados(corporationId),
      this.countConcluidos(true, corporationId),
      this.countConcluidos(false, corporationId),
      this.countVisibilidade(PublishOption.PUBLIC, corporationId),
      this.countVisibilidade(PublishOption.RESTRICTED, corporationId),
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
