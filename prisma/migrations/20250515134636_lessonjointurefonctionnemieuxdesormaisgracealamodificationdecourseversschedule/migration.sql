-- DropForeignKey
ALTER TABLE `Ticket` DROP FOREIGN KEY `Ticket_new_lesson_id_fkey`;

-- DropForeignKey
ALTER TABLE `Ticket` DROP FOREIGN KEY `Ticket_old_lesson_id_fkey`;

-- DropIndex
DROP INDEX `Ticket_new_lesson_id_fkey` ON `Ticket`;

-- DropIndex
DROP INDEX `Ticket_old_lesson_id_fkey` ON `Ticket`;

-- AddForeignKey
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_old_lesson_id_fkey` FOREIGN KEY (`old_lesson_id`) REFERENCES `Schedule`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Ticket` ADD CONSTRAINT `Ticket_new_lesson_id_fkey` FOREIGN KEY (`new_lesson_id`) REFERENCES `Schedule`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
