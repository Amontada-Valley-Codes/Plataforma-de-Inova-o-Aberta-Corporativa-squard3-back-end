-- DropForeignKey
ALTER TABLE "public"."Usuario" DROP CONSTRAINT "Usuario_corporacaoId_fkey";

-- AlterTable
ALTER TABLE "public"."Usuario" ALTER COLUMN "corporacaoId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Usuario" ADD CONSTRAINT "Usuario_corporacaoId_fkey" FOREIGN KEY ("corporacaoId") REFERENCES "public"."Corporacao"("id") ON DELETE SET NULL ON UPDATE CASCADE;
