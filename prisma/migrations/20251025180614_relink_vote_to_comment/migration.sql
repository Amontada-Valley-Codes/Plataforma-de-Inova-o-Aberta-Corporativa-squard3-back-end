/*
  Warnings:

  - You are about to drop the column `challengeId` on the `Vote` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,commentId]` on the table `Vote` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `commentId` to the `Vote` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Vote" DROP CONSTRAINT "Vote_challengeId_fkey";

-- DropIndex
DROP INDEX "public"."Vote_userId_challengeId_key";

-- AlterTable
ALTER TABLE "Vote" DROP COLUMN "challengeId",
ADD COLUMN     "commentId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Vote_userId_commentId_key" ON "Vote"("userId", "commentId");

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
