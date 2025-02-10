/*
  Warnings:

  - You are about to drop the column `room` on the `schedule` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[resourceId]` on the table `Room` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `room` MODIFY `type` ENUM('CLASSROOM', 'COMPUTER_LAB', 'LABORATORY', 'EXAM_ROOM', 'AUDITORIUM') NULL;

-- AlterTable
ALTER TABLE `schedule` DROP COLUMN `room`,
    ADD COLUMN `roomId` INTEGER NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Room_resourceId_key` ON `Room`(`resourceId`);

-- AddForeignKey
ALTER TABLE `Schedule` ADD CONSTRAINT `Schedule_roomId_fkey` FOREIGN KEY (`roomId`) REFERENCES `Room`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
