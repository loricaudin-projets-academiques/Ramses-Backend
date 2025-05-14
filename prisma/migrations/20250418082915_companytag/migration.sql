-- CreateEnum
CREATE TYPE "CompanyTag" AS ENUM ('PARTNER', 'CREATED');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "tags" "CompanyTag"[];
