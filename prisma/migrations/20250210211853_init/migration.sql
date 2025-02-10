/*
  Warnings:

  - You are about to drop the column `state` on the `notificationrgpd` table. All the data in the column will be lost.
  - Added the required column `stateNotif` to the `NotificationRgpd` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `notificationrgpd` DROP COLUMN `state`,
    ADD COLUMN `stateNotif` ENUM('REFUSED', 'ACCEPTED', 'NOT_SATE') NOT NULL;
