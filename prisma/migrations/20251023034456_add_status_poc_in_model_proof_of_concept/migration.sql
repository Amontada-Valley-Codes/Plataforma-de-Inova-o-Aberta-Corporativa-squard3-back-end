-- CreateEnum
CREATE TYPE "statusPOC" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- AlterTable
ALTER TABLE "ProofOfConcept" ADD COLUMN     "status" "statusPOC" NOT NULL DEFAULT 'PENDING';
