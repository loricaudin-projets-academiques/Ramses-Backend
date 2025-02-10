/*
  Warnings:

  - Added the required column `semester` to the `Group` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Group` ADD COLUMN `semester` ENUM('AUTOMNE', 'PRINTEMPS', 'ANNEE') NOT NULL;
