-- AlterTable
ALTER TABLE `User` ADD COLUMN `secondRoleId` INTEGER NULL;

-- CreateTable
CREATE TABLE `SecondRole` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mainRole` ENUM('ADMIN', 'TEACHER', 'STUDENT', 'STAFF') NOT NULL,
    `name` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_secondRoleId_fkey` FOREIGN KEY (`secondRoleId`) REFERENCES `SecondRole`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
