-- CreateEnum
CREATE TYPE "StartupStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DISABLED');

-- AlterTable
ALTER TABLE "Startup" ADD COLUMN     "StartupStatus" "StartupStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "reason" TEXT;
