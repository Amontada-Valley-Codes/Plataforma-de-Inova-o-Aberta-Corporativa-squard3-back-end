/*
  Warnings:

  - A unique constraint covering the columns `[emailDeContato]` on the table `Startup` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'MEMBRO_STARTUP';

-- AlterTable
ALTER TABLE "Startup" ADD COLUMN     "emailDeContato" TEXT;

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN     "startupId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Startup_emailDeContato_key" ON "Startup"("emailDeContato");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE SET NULL ON UPDATE CASCADE;
