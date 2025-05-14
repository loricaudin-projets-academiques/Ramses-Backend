/*
  Warnings:

  - The primary key for the `OldPersonalData` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "OldPersonalData" DROP CONSTRAINT "OldPersonalData_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "OldPersonalData_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "OldPersonalData_id_seq";
