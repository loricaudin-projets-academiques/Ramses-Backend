/*
  Warnings:

  - Added the required column `company_id` to the `CompanyComment` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Offer` DROP FOREIGN KEY `Offer_company_id_fkey`;

-- DropIndex
DROP INDEX `Offer_company_id_fkey` ON `Offer`;

-- AlterTable
ALTER TABLE `CompanyComment` ADD COLUMN `company_id` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Offer` MODIFY `company_id` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Offer` ADD CONSTRAINT `Offer_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `Company`(`id_company`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CompanyComment` ADD CONSTRAINT `CompanyComment_company_id_fkey` FOREIGN KEY (`company_id`) REFERENCES `Company`(`id_company`) ON DELETE RESTRICT ON UPDATE CASCADE;
