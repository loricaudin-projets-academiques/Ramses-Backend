/*
  Warnings:

  - A unique constraint covering the columns `[resourceCode]` on the table `Group` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `group` ADD COLUMN `resourceCode` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Group_resourceCode_key` ON `Group`(`resourceCode`);
