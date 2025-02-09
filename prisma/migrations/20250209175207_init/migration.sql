/*
  Warnings:

  - Added the required column `sendByWho` to the `MessageRgpd` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `messagergpd` ADD COLUMN `sendByWho` ENUM('ADMIN', 'NOTADMIN') NOT NULL,
    ADD COLUMN `view` BOOLEAN NOT NULL DEFAULT false;
