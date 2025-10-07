import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { Estagio, Role, Startup } from "@prisma/client"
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
          const userEmail = startups.emailDeContato || `contato_${startups.cnpj}@plataforma.com`;
      
          try {
        // 2. Cria ou Atualiza a Startup
        const startup = await this.prisma.startup.upsert({
          where: { cnpj: startups.cnpj },
          update: { nome: startups.nome }, // Atualiza apenas se necessário
          create: {...startups},
        });

        // 3. Cria o Usuário MEMBRO_STARTUP e o vincula
        await this.prisma.usuario.upsert({
          where: { email: userEmail },
          update: { 
            // Se o usuário já existir, apenas garante que está vinculado à startup correta
            startupId: startup.id,
            role: Role.MEMBRO_STARTUP 
          },
          create: {
            nome: `Membro ${startup.nome}`,
            email: userEmail,
            password: hashedPassword, // Usa a senha hasheada
            role: Role.MEMBRO_STARTUP,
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
  async findAll(filters: { tecnologia?: string, setor?: string, problema?: string, estagio?: Estagio }) {
    return this.prisma.startup.findMany({
      where: {
        tecnologias: filters.tecnologia
          ? { contains: filters.tecnologia, mode: 'insensitive' }
          : undefined,
        segmentoDeAtuacao: filters.setor
          ? { contains: filters.setor, mode: 'insensitive' }
          : undefined,
        problemasQueResolve: filters.problema
          ? { contains: filters.problema, mode: 'insensitive' }
          : undefined,
        estagioDeMaturidade: filters.estagio
      },
    });
  }
  async findByName(busca: string) {
    return await this.prisma.startup.findMany({
      where: {
        nome: {
          contains: busca,
          mode: 'insensitive'
        }
      }
    });
  }

}