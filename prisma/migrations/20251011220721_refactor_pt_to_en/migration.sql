/*
  Warnings:

  - You are about to drop the column `emailDeContato` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `estagioDeMaturidade` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `fundadoores` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `localizacao` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `nome` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `problemasQueResolve` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `segmentoDeAtuacao` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the column `tecnologias` on the `Startup` table. All the data in the column will be lost.
  - You are about to drop the `Conexao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Corporacao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Desafio` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Usuario` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[contactEmail]` on the table `Startup` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `areaOfExpertise` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `location` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `maturityStage` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `problemsSolved` to the `Startup` table without a default value. This is not possible if the table is not empty.
  - Added the required column `technologies` to the `Startup` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "FunnelStage" AS ENUM ('GENERATION', 'PRE_SCREENING', 'IDEATION', 'DETAILED_SCREENING', 'EXPERIMENTATION');

-- CreateEnum
CREATE TYPE "PublishOption" AS ENUM ('PUBLIC', 'RESTRICTED');

-- CreateEnum
CREATE TYPE "MaturityStage" AS ENUM ('IDEATION', 'OPERATION', 'TRACTION', 'SCALE');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('COMMON', 'EVALUATOR', 'MANAGER', 'ADMIN', 'STARTUP_MEMBER');

-- CreateEnum
CREATE TYPE "ConnectionStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- DropForeignKey
ALTER TABLE "public"."Comment" DROP CONSTRAINT "Comment_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Comment" DROP CONSTRAINT "Comment_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Conexao" DROP CONSTRAINT "Conexao_desafioId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Conexao" DROP CONSTRAINT "Conexao_startupId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Desafio" DROP CONSTRAINT "Desafio_corporacaoId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Evaluation" DROP CONSTRAINT "Evaluation_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Evaluation" DROP CONSTRAINT "Evaluation_evaluatorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Usuario" DROP CONSTRAINT "Usuario_corporacaoId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Usuario" DROP CONSTRAINT "Usuario_startupId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Vote" DROP CONSTRAINT "Vote_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Vote" DROP CONSTRAINT "Vote_userId_fkey";

-- DropIndex
DROP INDEX "public"."Startup_emailDeContato_key";

-- AlterTable
ALTER TABLE "Startup" DROP COLUMN "emailDeContato",
DROP COLUMN "estagioDeMaturidade",
DROP COLUMN "fundadoores",
DROP COLUMN "localizacao",
DROP COLUMN "nome",
DROP COLUMN "problemasQueResolve",
DROP COLUMN "segmentoDeAtuacao",
DROP COLUMN "tecnologias",
ADD COLUMN     "areaOfExpertise" TEXT NOT NULL,
ADD COLUMN     "contactEmail" TEXT,
ADD COLUMN     "founders" TEXT[],
ADD COLUMN     "location" TEXT NOT NULL,
ADD COLUMN     "maturityStage" "MaturityStage" NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "problemsSolved" TEXT NOT NULL,
ADD COLUMN     "technologies" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."Conexao";

-- DropTable
DROP TABLE "public"."Corporacao";

-- DropTable
DROP TABLE "public"."Desafio";

-- DropTable
DROP TABLE "public"."Usuario";

-- DropEnum
DROP TYPE "public"."ConexaoStatus";

-- DropEnum
DROP TYPE "public"."Estagio";

-- DropEnum
DROP TYPE "public"."Funil";

-- DropEnum
DROP TYPE "public"."Opcao";

-- DropEnum
DROP TYPE "public"."Role";

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "theme" TEXT NOT NULL,
    "publishOption" "PublishOption" NOT NULL,
    "corporationId" TEXT NOT NULL,
    "status" "FunnelStage" NOT NULL DEFAULT 'GENERATION',

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Corporation" (
    "id" TEXT NOT NULL,
    "cnpj" VARCHAR(18) NOT NULL,
    "legalName" VARCHAR(255) NOT NULL,
    "tradingName" VARCHAR(255),
    "foundationDate" DATE,
    "mainAddress" VARCHAR(255) NOT NULL,
    "mainPhone" VARCHAR(20),
    "generalEmail" VARCHAR(150),
    "website" VARCHAR(255),
    "sector" VARCHAR(100) NOT NULL,
    "size" VARCHAR(50) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Corporation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'COMMON',
    "corporationId" TEXT,
    "startupId" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Connection" (
    "id" TEXT NOT NULL,
    "status" "ConnectionStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "challengeId" TEXT NOT NULL,
    "startupId" TEXT NOT NULL,

    CONSTRAINT "Connection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Corporation_cnpj_key" ON "Corporation"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Connection_challengeId_startupId_key" ON "Connection"("challengeId", "startupId");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_contactEmail_key" ON "Startup"("contactEmail");

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_corporationId_fkey" FOREIGN KEY ("corporationId") REFERENCES "Corporation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_corporationId_fkey" FOREIGN KEY ("corporationId") REFERENCES "Corporation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Connection" ADD CONSTRAINT "Connection_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Connection" ADD CONSTRAINT "Connection_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluation" ADD CONSTRAINT "Evaluation_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
