/*
  Warnings:

  - The values [NOT_SATE] on the enum `NotificationRgpd_stateNotif` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `notificationrgpd` MODIFY `stateNotif` ENUM('REFUSED', 'ACCEPTED', 'NOT_YET') NOT NULL;
