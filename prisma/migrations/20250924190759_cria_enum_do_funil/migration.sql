/*
  Warnings:

  - Added the required column `status` to the `Desafio` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."Funil" AS ENUM ('GERACAO', 'PRE_TRIAGEM', 'IDEACAO', 'TRIAGEM_DETALHADA', 'EXPERIMENTACAO');

-- AlterTable
ALTER TABLE "public"."Desafio" ADD COLUMN     "status" "public"."Funil" NOT NULL;
