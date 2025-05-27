-- DropForeignKey
ALTER TABLE `Ticket` DROP FOREIGN KEY `Ticket_new_lesson_id_fkey`;

-- DropIndex
DROP INDEX `Ticket_new_lesson_id_fkey` ON `Ticket`;

-- AlterTable
ALTER TABLE `Ticket` MODIFY `new_lesson_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_new_lesson_id_fkey` FOREIGN KEY (`new_lesson_id`) REFERENCES `Schedule`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
