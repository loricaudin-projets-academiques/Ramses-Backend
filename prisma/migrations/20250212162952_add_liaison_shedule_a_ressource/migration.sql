-- AlterTable
ALTER TABLE `Schedule` ADD COLUMN `ressourceId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Schedule` ADD CONSTRAINT `Schedule_ressourceId_fkey` FOREIGN KEY (`ressourceId`) REFERENCES `Ressource`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
