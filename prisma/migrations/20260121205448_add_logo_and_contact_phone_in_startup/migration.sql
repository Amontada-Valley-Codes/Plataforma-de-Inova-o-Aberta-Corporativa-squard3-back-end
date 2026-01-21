/*
  Warnings:

  - A unique constraint covering the columns `[contactPhone]` on the table `Startup` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `logo` to the `Startup` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Startup" ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "logo" JSONB NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Startup_contactPhone_key" ON "Startup"("contactPhone");
