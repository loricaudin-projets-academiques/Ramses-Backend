/*
  Warnings:

  - You are about to drop the column `userId` on the `Note` table. All the data in the column will be lost.
  - You are about to drop the column `value` on the `Note` table. All the data in the column will be lost.
  - Added the required column `assignedTeacherId` to the `Note` table without a default value. This is not possible if the table is not empty.
  - Added the required column `depositDateTime` to the `Note` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subject` to the `Note` table without a default value. This is not possible if the table is not empty.
  - Added the required column `testDateTime` to the `Note` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Note` DROP FOREIGN KEY `Note_userId_fkey`;

-- AlterTable
ALTER TABLE `Note` DROP COLUMN `userId`,
    DROP COLUMN `value`,
    ADD COLUMN `assignedTeacherId` INTEGER NOT NULL,
    ADD COLUMN `depositDateTime` DATETIME(3) NOT NULL,
    ADD COLUMN `isDeposited` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `linkTomuss` VARCHAR(191) NULL,
    ADD COLUMN `subject` VARCHAR(191) NOT NULL,
    ADD COLUMN `testDateTime` DATETIME(3) NOT NULL;

-- AddForeignKey
ALTER TABLE `Note` ADD CONSTRAINT `Note_assignedTeacherId_fkey` FOREIGN KEY (`assignedTeacherId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
