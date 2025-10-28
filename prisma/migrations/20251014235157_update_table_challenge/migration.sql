/*
  Warnings:

  - You are about to drop the column `theme` on the `Challenge` table. All the data in the column will be lost.
  - Added the required column `description` to the `Challenge` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sector` to the `Challenge` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "challengeSector" AS ENUM ('HEALTH', 'EDUCATION', 'TECHNOLOGY', 'FINANCIAL', 'SALES');

-- AlterTable
ALTER TABLE "Challenge" DROP COLUMN "theme",
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "sector" "challengeSector" NOT NULL;
