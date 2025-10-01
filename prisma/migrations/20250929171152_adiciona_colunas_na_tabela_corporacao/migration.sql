/*
  Warnings:

  - You are about to drop the column `nome` on the `Corporacao` table. All the data in the column will be lost.
  - Added the required column `dataAtualizacao` to the `Corporacao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `enderecoPrincipal` to the `Corporacao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nomeLegal` to the `Corporacao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `porte` to the `Corporacao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `setor` to the `Corporacao` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Corporacao" DROP COLUMN "nome",
ADD COLUMN     "ativa" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "dataAtualizacao" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "dataCriacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "dataFundacao" DATE,
ADD COLUMN     "emailGeral" VARCHAR(150),
ADD COLUMN     "enderecoPrincipal" VARCHAR(255) NOT NULL,
ADD COLUMN     "nomeFantasia" VARCHAR(255),
ADD COLUMN     "nomeLegal" VARCHAR(255) NOT NULL,
ADD COLUMN     "porte" VARCHAR(50) NOT NULL,
ADD COLUMN     "setor" VARCHAR(100) NOT NULL,
ADD COLUMN     "telefonePrincipal" VARCHAR(20),
ADD COLUMN     "website" VARCHAR(255);
