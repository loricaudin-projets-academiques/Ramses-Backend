/*
  Warnings:

  - You are about to drop the column `company` on the `Offer` table. All the data in the column will be lost.
  - The primary key for the `User` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Added the required column `company_id` to the `Offer` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Absence` DROP FOREIGN KEY `Absence_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Affectation` DROP FOREIGN KEY `Affectation_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `Availability` DROP FOREIGN KEY `Availability_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Competence` DROP FOREIGN KEY `Competence_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `ConsentLog` DROP FOREIGN KEY `ConsentLog_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Disponibilite` DROP FOREIGN KEY `Disponibilite_enseignantId_fkey`;

-- DropForeignKey
ALTER TABLE `Document` DROP FOREIGN KEY `Document_ownerId_fkey`;

-- DropForeignKey
ALTER TABLE `Grade` DROP FOREIGN KEY `Grade_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `Mail` DROP FOREIGN KEY `Mail_recipientId_fkey`;

-- DropForeignKey
ALTER TABLE `Mail` DROP FOREIGN KEY `Mail_senderId_fkey`;

-- DropForeignKey
ALTER TABLE `MessageRgpd` DROP FOREIGN KEY `MessageRgpd_receiverId_fkey`;

-- DropForeignKey
ALTER TABLE `MessageRgpd` DROP FOREIGN KEY `MessageRgpd_senderId_fkey`;

-- DropForeignKey
ALTER TABLE `Note` DROP FOREIGN KEY `Note_assignedTeacherId_fkey`;

-- DropForeignKey
ALTER TABLE `Notification` DROP FOREIGN KEY `Notification_userId_fkey`;

-- DropForeignKey
ALTER TABLE `NotificationRgpd` DROP FOREIGN KEY `NotificationRgpd_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Offer` DROP FOREIGN KEY `Offer_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `Offer` DROP FOREIGN KEY `Offer_tutorId_fkey`;

-- DropForeignKey
ALTER TABLE `OldPersonalData` DROP FOREIGN KEY `OldPersonalData_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Ressource` DROP FOREIGN KEY `Ressource_teacherId_fkey`;

-- DropForeignKey
ALTER TABLE `RgpdLog` DROP FOREIGN KEY `RgpdLog_userId_fkey`;

-- DropForeignKey
ALTER TABLE `Schedule` DROP FOREIGN KEY `Schedule_teacherId_fkey`;

-- DropForeignKey
ALTER TABLE `ScheduleModificationRequest` DROP FOREIGN KEY `ScheduleModificationRequest_userId_fkey`;

-- DropIndex
DROP INDEX `Absence_userId_fkey` ON `Absence`;

-- DropIndex
DROP INDEX `Affectation_enseignantId_fkey` ON `Affectation`;

-- DropIndex
DROP INDEX `Availability_userId_fkey` ON `Availability`;

-- DropIndex
DROP INDEX `Competence_enseignantId_fkey` ON `Competence`;

-- DropIndex
DROP INDEX `ConsentLog_userId_fkey` ON `ConsentLog`;

-- DropIndex
DROP INDEX `Disponibilite_enseignantId_fkey` ON `Disponibilite`;

-- DropIndex
DROP INDEX `Document_ownerId_fkey` ON `Document`;

-- DropIndex
DROP INDEX `Grade_studentId_fkey` ON `Grade`;

-- DropIndex
DROP INDEX `Mail_recipientId_fkey` ON `Mail`;

-- DropIndex
DROP INDEX `Mail_senderId_fkey` ON `Mail`;

-- DropIndex
DROP INDEX `MessageRgpd_receiverId_fkey` ON `MessageRgpd`;

-- DropIndex
DROP INDEX `MessageRgpd_senderId_fkey` ON `MessageRgpd`;

-- DropIndex
DROP INDEX `Note_assignedTeacherId_fkey` ON `Note`;

-- DropIndex
DROP INDEX `Notification_userId_fkey` ON `Notification`;

-- DropIndex
DROP INDEX `NotificationRgpd_userId_fkey` ON `NotificationRgpd`;

-- DropIndex
DROP INDEX `Offer_studentId_fkey` ON `Offer`;

-- DropIndex
DROP INDEX `Offer_tutorId_fkey` ON `Offer`;

-- DropIndex
DROP INDEX `OldPersonalData_userId_fkey` ON `OldPersonalData`;

-- DropIndex
DROP INDEX `Ressource_teacherId_fkey` ON `Ressource`;

-- DropIndex
DROP INDEX `RgpdLog_userId_fkey` ON `RgpdLog`;

-- DropIndex
DROP INDEX `Schedule_teacherId_fkey` ON `Schedule`;

-- DropIndex
DROP INDEX `ScheduleModificationRequest_userId_fkey` ON `ScheduleModificationRequest`;

-- AlterTable
ALTER TABLE `Absence` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Affectation` MODIFY `enseignantId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Availability` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Competence` MODIFY `enseignantId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `ConsentLog` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Disponibilite` MODIFY `enseignantId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Document` MODIFY `ownerId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Grade` MODIFY `studentId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Mail` MODIFY `senderId` VARCHAR(191) NOT NULL,
    MODIFY `recipientId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `MessageRgpd` MODIFY `senderId` VARCHAR(191) NOT NULL,
    MODIFY `receiverId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Note` MODIFY `assignedTeacherId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Notification` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `NotificationRgpd` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Offer` DROP COLUMN `company`,
    ADD COLUMN `company_id` VARCHAR(191) NOT NULL,
    MODIFY `tutorId` VARCHAR(191) NULL,
    MODIFY `studentId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `OldPersonalData` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Ressource` MODIFY `teacherId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `RgpdLog` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Schedule` MODIFY `teacherId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `ScheduleModificationRequest` MODIFY `userId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `User` DROP PRIMARY KEY,
    MODIFY `id` VARCHAR(191) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- CreateTable
CREATE TABLE `Company` (
    `id_company` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `naf_code` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `blacklisted` BOOLEAN NOT NULL DEFAULT false,
    `validated` BOOLEAN NOT NULL,
    `created_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_company`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ContactEmployee` (
    `contact_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `archived` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('RH', 'TUTOR', 'DIRECTOR', 'CTO') NULL,
    `company_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`contact_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CompanyComment` (
    `id` VARCHAR(191) NOT NULL,
    `author_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Grade` ADD CONSTRAINT `Grade_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Availability` ADD CONSTRAINT `Availability_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Absence` ADD CONSTRAINT `Absence_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Schedule` ADD CONSTRAINT `Schedule_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ScheduleModificationRequest` ADD CONSTRAINT `ScheduleModificationRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Note` ADD CONSTRAINT `Note_assignedTeacherId_fkey` FOREIGN KEY (`assignedTeacherId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_tutorId_fkey` FOREIGN KEY (`tutorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `Company`(`id_company`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ContactEmployee` ADD CONSTRAINT `ContactEmployee_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `Company`(`id_company`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CompanyComment` ADD CONSTRAINT `CompanyComment_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Mail` ADD CONSTRAINT `Mail_senderId_fkey` FOREIGN KEY (`senderId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Mail` ADD CONSTRAINT `Mail_recipientId_fkey` FOREIGN KEY (`recipientId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Document` ADD CONSTRAINT `Document_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RgpdLog` ADD CONSTRAINT `RgpdLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ConsentLog` ADD CONSTRAINT `ConsentLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OldPersonalData` ADD CONSTRAINT `OldPersonalData_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MessageRgpd` ADD CONSTRAINT `MessageRgpd_senderId_fkey` FOREIGN KEY (`senderId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MessageRgpd` ADD CONSTRAINT `MessageRgpd_receiverId_fkey` FOREIGN KEY (`receiverId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NotificationRgpd` ADD CONSTRAINT `NotificationRgpd_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ressource` ADD CONSTRAINT `Ressource_teacherId_fkey` FOREIGN KEY (`teacherId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Affectation` ADD CONSTRAINT `Affectation_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Competence` ADD CONSTRAINT `Competence_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Disponibilite` ADD CONSTRAINT `Disponibilite_enseignantId_fkey` FOREIGN KEY (`enseignantId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
