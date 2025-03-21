/*
  Warnings:

  - The values [TUTOR] on the enum `ContactEmployee_status` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `content` to the `CompanyComment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `CompanyComment` ADD COLUMN `content` TEXT NOT NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `ContactEmployee` MODIFY `status` ENUM('RH', 'DIRECTOR', 'CTO') NULL;

-- CreateTable
CREATE TABLE `Job` (
    `job_id` VARCHAR(191) NOT NULL,
    `start_date` DATETIME(3) NOT NULL,
    `end_date` DATETIME(3) NOT NULL,
    `student_id` VARCHAR(191) NOT NULL,
    `tutor_id` VARCHAR(191) NOT NULL,
    `company_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`job_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Job` ADD CONSTRAINT `Job_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `Company`(`id_company`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Job` ADD CONSTRAINT `Job_student_id_fkey` FOREIGN KEY (`student_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Job` ADD CONSTRAINT `Job_tutor_id_fkey` FOREIGN KEY (`tutor_id`) REFERENCES `ContactEmployee`(`contact_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
