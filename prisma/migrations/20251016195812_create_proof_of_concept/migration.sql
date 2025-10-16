-- CreateTable
CREATE TABLE "ProofOfConcept" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "contactPerson" TEXT NOT NULL,
    "projectLink" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "challengeId" TEXT NOT NULL,
    "startupId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "ProofOfConcept_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProofOfConcept" ADD CONSTRAINT "ProofOfConcept_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
