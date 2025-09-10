-- CreateEnum
CREATE TYPE "public"."Opcao" AS ENUM ('PUBLICO', 'RESTRITO');

-- CreateEnum
CREATE TYPE "public"."Estagio" AS ENUM ('IDEACAO', 'OPERACAO', 'TRACAO', 'ESCALA');

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('COMUM', 'AVALIADOR', 'GESTOR', 'ADMIN');

-- CreateTable
CREATE TABLE "public"."Desafio" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "dataDeInicio" TIMESTAMP(3) NOT NULL,
    "dataDeFim" TIMESTAMP(3) NOT NULL,
    "tema" TEXT NOT NULL,
    "publicar" "public"."Opcao" NOT NULL,
    "corporacaoId" TEXT NOT NULL,

    CONSTRAINT "Desafio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Startup" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cnpj" VARCHAR(18) NOT NULL,
    "segmentoDeAtuacao" TEXT NOT NULL,
    "problemasQueResolve" TEXT NOT NULL,
    "tecnologias" TEXT NOT NULL,
    "estagioDeMaturidade" "public"."Estagio" NOT NULL,
    "localizacao" TEXT NOT NULL,
    "fundadoores" TEXT[],
    "pitch" TEXT NOT NULL,
    "links" TEXT[],

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Corporacao" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cnpj" VARCHAR(18) NOT NULL,

    CONSTRAINT "Corporacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL DEFAULT 'COMUM',
    "corporacaoId" TEXT NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Startup_cnpj_key" ON "public"."Startup"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Corporacao_cnpj_key" ON "public"."Corporacao"("cnpj");

-- AddForeignKey
ALTER TABLE "public"."Desafio" ADD CONSTRAINT "Desafio_corporacaoId_fkey" FOREIGN KEY ("corporacaoId") REFERENCES "public"."Corporacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Usuario" ADD CONSTRAINT "Usuario_corporacaoId_fkey" FOREIGN KEY ("corporacaoId") REFERENCES "public"."Corporacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
