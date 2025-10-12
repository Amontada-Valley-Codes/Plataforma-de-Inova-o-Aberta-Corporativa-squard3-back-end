import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { MaturityStage, UserRole, Startup } from "@prisma/client"
import * as bcrypt from 'bcrypt'
@Injectable()
export class StartupsService {

  constructor(private prisma: PrismaService) { }

  async onModuleInit() {
    console.log('StartupService inicializado. Iniciando importação de startup...');
    await this.importarStartupJson();
  }

  async importarStartupJson() {
    const jsonPath = path.join(__dirname, '..', '..', 'startups.json');
    try {
      const data: Startup[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      const senhaPadrao = 'startup1342';
      const hashedPassword = await bcrypt.hash(senhaPadrao, 10);

      console.log(`Iniciando importação de ${data.length} startups...`);
      try {
        for (const startups of data) {
          const userEmail = startups.contactEmail || `contato_${startups.cnpj}@plataforma.com`;
      
          try {
        // 2. Cria ou Atualiza a Startup
        const startup = await this.prisma.startup.upsert({
          where: { cnpj: startups.cnpj },
          update: { name: startups.name }, // Atualiza apenas se necessário
          create: {...startups},
        });

        // 3. Cria o Usuário STARTUP_MEMBER e o vincula
        await this.prisma.user.upsert({
          where: { email: userEmail },
          update: { 
            // Se o usuário já existir, apenas garante que está vinculado à startup correta
            startupId: startup.id,
            role: UserRole.STARTUP_MEMBER 
          },
          create: {
            name: `Membro ${startup.name}`,
            email: userEmail,
            password: hashedPassword, // Usa a senha hasheada
            role: UserRole.STARTUP_MEMBER,
            startupId: startup.id, // Vincula à Startup recém-criada
          },
        });

      } catch (e) {
        console.error(`\nErro ao processar Startup ${startups.cnpj}:`, e.message);
        // Continue para a próxima Startup, mesmo com erro em uma
        continue; 
      }
    }
    console.log('\nImportação de Startups e Usuários concluída com sucesso!');
    console.log(`Lembre-se: A senha padrão é "${senhaPadrao}".`);
      } catch (e) {
        console.error(`Erro inesperado ao processar ${JSON.stringify(data)}:`, e.message);
      }
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.error(`Erro: Arquivo JSON '${jsonPath}' não encontrado.`);
      } else if (error instanceof SyntaxError) {
        console.error(`Erro: Arquivo JSON inválido '${jsonPath}'.`, error.message);
      } else {
        console.error('Erro durante a importação:', error);
      }
    }
  }
  async findAll(filters: { technologies?: string, sector?: string, problemsSolved?: string, MaturityStage?: MaturityStage }) {
    return this.prisma.startup.findMany({
      where: {
        technologies: filters.technologies
          ? { contains: filters.technologies, mode: 'insensitive' }
          : undefined,
        areaOfExpertise: filters.sector
          ? { contains: filters.sector, mode: 'insensitive' }
          : undefined,
        problemsSolved: filters.problemsSolved
          ? { contains: filters.problemsSolved, mode: 'insensitive' }
          : undefined,
        maturityStage: filters.MaturityStage
      },
    });
  }
  async findByName(busca: string) {
    return await this.prisma.startup.findMany({
      where: {
        name: {
          contains: busca,
          mode: 'insensitive'
        }
      }
    });
  }

}