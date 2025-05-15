/*
  Warnings:

  - The values [HIGH] on the enum `Availability_availabilityLevel` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[codeApogee]` on the table `ResourceApogee` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `Availability` MODIFY `availabilityLevel` ENUM('LOW', 'MEDIUM', 'HIGHT') NOT NULL DEFAULT 'LOW';

-- CreateIndex
CREATE UNIQUE INDEX `ResourceApogee_codeApogee_key` ON `ResourceApogee`(`codeApogee`);
