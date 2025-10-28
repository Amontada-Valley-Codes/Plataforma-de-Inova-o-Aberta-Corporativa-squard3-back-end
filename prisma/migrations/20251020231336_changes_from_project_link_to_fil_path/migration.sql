/*
  Warnings:

  - You are about to drop the column `projectLink` on the `ProofOfConcept` table. All the data in the column will be lost.
  - Added the required column `filePath` to the `ProofOfConcept` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProofOfConcept" DROP COLUMN "projectLink",
ADD COLUMN     "filePath" TEXT NOT NULL;
