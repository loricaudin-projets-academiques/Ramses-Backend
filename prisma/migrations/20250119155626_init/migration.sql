/*
  Warnings:

  - A unique constraint covering the columns `[rgpdLogId]` on the table `OldPersonalData` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `oldpersonaldata` ADD COLUMN `rgpdLogId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `OldPersonalData_rgpdLogId_key` ON `OldPersonalData`(`rgpdLogId`);

-- AddForeignKey
ALTER TABLE `OldPersonalData` ADD CONSTRAINT `OldPersonalData_rgpdLogId_fkey` FOREIGN KEY (`rgpdLogId`) REFERENCES `RgpdLog`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
