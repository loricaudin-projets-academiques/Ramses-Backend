/*
  Warnings:

  - You are about to drop the column `tutorId` on the `Offer` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `Offer` DROP FOREIGN KEY `Offer_tutorId_fkey`;

-- DropIndex
DROP INDEX `Offer_tutorId_fkey` ON `Offer`;

-- AlterTable
ALTER TABLE `Offer` DROP COLUMN `tutorId`;
