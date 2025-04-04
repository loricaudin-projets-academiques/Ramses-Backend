/*
  Warnings:

  - You are about to drop the column `isVacataire` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `User` DROP COLUMN `isVacataire`,
    DROP COLUMN `status`,
    ADD COLUMN `legalGuardianEmail` VARCHAR(191) NULL,
    ADD COLUMN `legalGuardianFirstName` VARCHAR(191) NULL,
    ADD COLUMN `legalGuardianLastName` VARCHAR(191) NULL,
    ADD COLUMN `legalGuardianPhone` VARCHAR(191) NULL;
