import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private static pool: Pool;
  private static adapter: PrismaPg;

  constructor() {
    // 1. Configuramos o Pool de conexão do driver 'pg'
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    
    // 2. Criamos o adaptador do Prisma para PostgreSQL
    const adapter = new PrismaPg(pool);

    // 3. Passamos o adaptador para o construtor do PrismaClient via super()
    super({ adapter });
    
    PrismaService.pool = pool;
    PrismaService.adapter = adapter;
  }

  async onModuleInit() {
    // No Prisma 7 com Adaptadores, o $connect() é opcional, 
    // mas mantê-lo garante que a conexão seja testada no startup.
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    // É importante fechar o pool de conexões do driver nativo também
    await PrismaService.pool.end();
  }
}