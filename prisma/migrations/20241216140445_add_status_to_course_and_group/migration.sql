-- AlterTable
ALTER TABLE `course` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'active';

-- AlterTable
ALTER TABLE `group` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'active';
