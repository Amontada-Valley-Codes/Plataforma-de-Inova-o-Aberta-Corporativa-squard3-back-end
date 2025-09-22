-- CreateEnum
CREATE TYPE "public"."ConexaoStatus" AS ENUM ('PEDENTE', 'ACEITADA', 'REJEITADA');

-- CreateTable
CREATE TABLE "public"."Conexao" (
    "id" TEXT NOT NULL,
    "status" "public"."ConexaoStatus" NOT NULL,
    "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "desafioId" TEXT NOT NULL,
    "startupId" TEXT NOT NULL,

    CONSTRAINT "Conexao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Conexao_desafioId_startupId_key" ON "public"."Conexao"("desafioId", "startupId");

-- AddForeignKey
ALTER TABLE "public"."Conexao" ADD CONSTRAINT "Conexao_desafioId_fkey" FOREIGN KEY ("desafioId") REFERENCES "public"."Desafio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Conexao" ADD CONSTRAINT "Conexao_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "public"."Startup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
