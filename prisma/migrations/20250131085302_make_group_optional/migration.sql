-- DropForeignKey
ALTER TABLE `schedule` DROP FOREIGN KEY `Schedule_groupId_fkey`;

-- DropForeignKey
ALTER TABLE `schedule` DROP FOREIGN KEY `Schedule_teacherId_fkey`;

-- DropIndex
DROP INDEX `Schedule_groupId_fkey` ON `schedule`;

-- DropIndex
DROP INDEX `Schedule_teacherId_fkey` ON `schedule`;

-- AlterTable
ALTER TABLE `schedule` MODIFY `room` VARCHAR(191) NULL,
    MODIFY `teacherId` INTEGER NULL,
    MODIFY `groupId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Schedule` ADD CONSTRAINT `Schedule_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Schedule` ADD CONSTRAINT `Schedule_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
