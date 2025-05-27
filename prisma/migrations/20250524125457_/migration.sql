/*
  Warnings:

  - The values [HIGHT] on the enum `Availability_availabilityLevel` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `Availability` MODIFY `availabilityLevel` ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'LOW';
