/*
  Warnings:

  - A unique constraint covering the columns `[contactPhone]` on the table `Startup` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Startup" ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "logo" JSONB;

-- CreateIndex
CREATE UNIQUE INDEX "Startup_contactPhone_key" ON "Startup"("contactPhone");
