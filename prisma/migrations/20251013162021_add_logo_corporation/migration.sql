/*
  Warnings:

  - Added the required column `logo` to the `Corporation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Corporation" ADD COLUMN     "logo" JSONB NOT NULL;
