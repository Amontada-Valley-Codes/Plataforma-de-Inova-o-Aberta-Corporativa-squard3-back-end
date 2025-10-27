-- DropForeignKey
ALTER TABLE "public"."ProofOfConcept" DROP CONSTRAINT "ProofOfConcept_challengeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ProofOfConcept" DROP CONSTRAINT "ProofOfConcept_createdById_fkey";

-- DropForeignKey
ALTER TABLE "public"."ProofOfConcept" DROP CONSTRAINT "ProofOfConcept_startupId_fkey";

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
