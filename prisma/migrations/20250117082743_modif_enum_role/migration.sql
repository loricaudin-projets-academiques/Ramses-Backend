/*
  Warnings:

  - The values [TEACHER,STUDENT] on the enum `User_role` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `groupId` to the `Note` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Note` ADD COLUMN `groupId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `User` MODIFY `role` ENUM('ADMIN', 'PROFESSEUR', 'ETUDIANT', 'STAFF') NOT NULL;

-- AddForeignKey
ALTER TABLE `Note` ADD CONSTRAINT `Note_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
