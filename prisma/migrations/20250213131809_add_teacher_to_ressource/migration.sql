-- DropForeignKey
ALTER TABLE `Ressource` DROP FOREIGN KEY `Ressource_teacherId_fkey`;

-- DropIndex
DROP INDEX `Ressource_teacherId_fkey` ON `Ressource`;

-- AlterTable
ALTER TABLE `Ressource` MODIFY `teacherId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Ressource` ADD CONSTRAINT `Ressource_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
