import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from 'src/prisma/prisma.service';
import { Estagio, Startup } from "@prisma/client"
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

      console.log(`Iniciando importação de ${data.length} startups...`);
      try {
        for (const startups of data) {
          await this.prisma.startup.upsert({
            where: { cnpj: startups.cnpj },
            update: {},
            create: startups,
          });
        }
        console.log('\nImportação de Startups concluída!');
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
  async findAll(filters: { tecnologia?: string, setor?: string, problema?: string, estagio?:Estagio }) {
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
        estagioDeMaturidade:filters.estagio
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