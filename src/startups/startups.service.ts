import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { MaturityStage, UserRole, Startup, StartupStatus } from "@prisma/client"
import * as bcrypt from 'bcrypt'
import { CreateStartupDto } from '../startups/dto/create-startup.dto';
import { Prisma } from '@prisma/client';

interface StartupFilters {
  technologies?: string;
  sector?: string;
  problemsSolved?: string;
  MaturityStage?: MaturityStage;
  startupStatus?: StartupStatus; 
}

@Injectable()
export class StartupsService {

  constructor(private prisma: PrismaService) { }

  async onModuleInit() {
    console.log('StartupService inicializado. Iniciando importação de startup...');
    await this.importarStartupJson();
  }

  async importarStartupJson() {
    const jsonPath = path.join(process.cwd(), 'startups.json');
    try {
      const data: Startup[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      const senhaPadrao = process.env.STARTUP_INITIAL_PASSWORD || 'Startup1342@';
      const hashedPassword = await bcrypt.hash(senhaPadrao, 10);

      console.log(`Iniciando importação de ${data.length} startups...`);
      try {
        for (const startups of data) {
          const userEmail = startups.contactEmail || `contato_${startups.cnpj}@plataforma.com`;
      
          try {
            const startup = await this.prisma.startup.upsert({
              where: { cnpj: startups.cnpj },
              update: { name: startups.name }, 
              create: {
                ...startups, 
                logo:{},
                StartupStatus: StartupStatus.APPROVED, 
                reason: null,
              },
            });

            await this.prisma.user.upsert({
              where: { email: userEmail },
              update: { 
                password:hashedPassword,
                startupId: startup.id,
                role: UserRole.STARTUP_MEMBER 
              },
              create: {
                name: `Membro ${startup.name}`,
                email: userEmail,
                password: hashedPassword,
                role: UserRole.STARTUP_MEMBER,
                startupId: startup.id,
              },
            });

          } catch (e) {
            console.error(`\nErro ao processar Startup ${startups.cnpj}:`, (e as Error).message);
            continue; 
          }
        }
        console.log('\nImportação de Startups e Usuários concluída com sucesso!');
        console.log(`Lembre-se: A senha padrão é "${senhaPadrao}".`);
      } catch (e) {
        console.error(`Erro inesperado ao processar os dados:`, (e as Error).message);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error(`Erro: Arquivo JSON '${jsonPath}' não encontrado.`);
      } else if (error instanceof SyntaxError) {
        console.error(`Erro: Arquivo JSON inválido '${jsonPath}'.`, (error as Error).message);
      } else {
        console.error('Erro durante a importação:', error);
      }
    }
  }

  async create(data: CreateStartupDto): Promise<Startup> {
    try {
      const newStartup = await this.prisma.startup.create({
        data:{
          areaOfExpertise:data.areaOfExpertise,
          cnpj:data.cnpj,
          location:data.location,
          maturityStage:data.maturityStage,
          name:data.name,
          pitch:data.pitch,
          problemsSolved:data.problemsSolved,
          technologies:data.technologies,
          contactEmail:data.contactEmail,
          contactPhone:data.contactPhone,
          founders:data.founders,
          links:data.links,
          logo:data.logo || Prisma.JsonNull,
          StartupStatus:StartupStatus.PENDING
        },
      });

      const userEmail = newStartup.contactEmail || `contato_${newStartup.cnpj}@plataforma.com`;
      const senhaPadrao = 'startup1342@';
      const hashedPassword = await bcrypt.hash(senhaPadrao, 10);

      await this.prisma.user.create({
        data: {
          name: `Membro ${newStartup.name}`,
          email: userEmail,
          password: hashedPassword,
          role: UserRole.STARTUP_MEMBER,
          startupId: newStartup.id,
        },
      });

      console.log(`Usuário de acesso para ${newStartup.name} criado. Senha temporária: ${senhaPadrao}`);

      return newStartup;

    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new NotFoundException('CNPJ ou email de contato já cadastrado.');
      }
      throw error;
    }
  }

  async updateStatus(startupId: string, newStatus: StartupStatus, reason?: string): Promise<Startup> {
    const existingStartup = await this.prisma.startup.findUnique({
      where: { id: startupId },
    });

    if (!existingStartup) {
      throw new NotFoundException(`Startup com ID ${startupId} não encontrada.`);
    }

    const updateData: { startupStatus: StartupStatus; reason?: string | null } = {
      startupStatus: newStatus,
    };

    if (newStatus === StartupStatus.APPROVED || newStatus === StartupStatus.PENDING) {
      updateData.reason = null;
    } else if (reason) {
      updateData.reason = reason;
    }

    const updatedStartup = await this.prisma.startup.update({
      where: { id: startupId },
      data: updateData,
    });
    
    if (newStatus === StartupStatus.APPROVED) {
            const startupUsers = await this.prisma.user.findMany({
                where: {
                    startupId: startupId,
                    role: UserRole.STARTUP_MEMBER
                }
            });

            if (startupUsers.length > 0) {
                console.log(`Startup ${updatedStartup.name} APROVADA. Notificando usuários: ${startupUsers.map(u => u.email).join(', ')}`);
            }
        }
        
        if (newStatus === StartupStatus.DISABLED || newStatus === StartupStatus.REJECTED) {
             console.log(`Startup ${updatedStartup.name} ${newStatus}. Razão: ${reason}`);
        }


    return updatedStartup;
  }

  async findAll(filters: StartupFilters) {
    const whereClause: Prisma.StartupWhereInput = {
        StartupStatus: filters.startupStatus || StartupStatus.APPROVED, 

        ...(filters.technologies && { technologies: { contains: filters.technologies, mode: 'insensitive' } }),
        ...(filters.sector && { areaOfExpertise: { contains: filters.sector, mode: 'insensitive' } }),
        ...(filters.problemsSolved && { problemsSolved: { contains: filters.problemsSolved, mode: 'insensitive' } }),
        ...(filters.MaturityStage && { maturityStage: filters.MaturityStage }),
    };

    return this.prisma.startup.findMany({
      where: whereClause,
      
    });
  }

  async findByName(busca: string) {

    return await this.prisma.startup.findMany({
      where: {
        StartupStatus: StartupStatus.APPROVED,
        name: {
          contains: busca,
          mode: 'insensitive'
        }
      }
    });
  }
  async countTotalStartups() {
    return this.prisma.startup.count();
  }

  async countStartupsByArea() {
    return this.prisma.startup.groupBy({
      by: ['areaOfExpertise'],
      _count: { id: true },
    });
  }
}