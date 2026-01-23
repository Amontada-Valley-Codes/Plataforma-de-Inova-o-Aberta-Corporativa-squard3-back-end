/*
  Warnings:

  - The values [IDEATION] on the enum `FunnelStage` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "FunnelStage_new" AS ENUM ('GENERATION', 'PRE_SCREENING', 'DETAILED_SCREENING', 'MATERIALIZATION', 'EXPERIMENTATION', 'SCALE');
ALTER TABLE "public"."Challenge" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Challenge" ALTER COLUMN "status" TYPE "FunnelStage_new" USING ("status"::text::"FunnelStage_new");
ALTER TABLE "Form" ALTER COLUMN "stage" TYPE "FunnelStage_new" USING ("stage"::text::"FunnelStage_new");
ALTER TYPE "FunnelStage" RENAME TO "FunnelStage_old";
ALTER TYPE "FunnelStage_new" RENAME TO "FunnelStage";
DROP TYPE "public"."FunnelStage_old";
ALTER TABLE "Challenge" ALTER COLUMN "status" SET DEFAULT 'GENERATION';
COMMIT;
