/*
  Warnings:

  - You are about to drop the column `annee` on the `Maquette` table. All the data in the column will be lost.
  - You are about to drop the column `semestre` on the `Maquette` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[annee_id,formation,semestre_id]` on the table `Maquette` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `annee_id` to the `Maquette` table without a default value. This is not possible if the table is not empty.
  - Added the required column `semestre_id` to the `Maquette` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `Maquette_annee_formation_semestre_key` ON `Maquette`;

-- AlterTable
ALTER TABLE `Maquette` DROP COLUMN `annee`,
    DROP COLUMN `semestre`,
    ADD COLUMN `annee_id` INTEGER NOT NULL,
    ADD COLUMN `semestre_id` INTEGER NOT NULL;

-- CreateTable
CREATE TABLE `Years` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `startYear` DATETIME(3) NOT NULL,
    `endYear` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SemesterNumber` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `semesterNumber` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Maquette_annee_id_formation_semestre_id_key` ON `Maquette`(`annee_id`, `formation`, `semestre_id`);

-- AddForeignKey
ALTER TABLE `Maquette` ADD CONSTRAINT `Maquette_annee_id_fkey` FOREIGN KEY (`annee_id`) REFERENCES `Years`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Maquette` ADD CONSTRAINT `Maquette_semestre_id_fkey` FOREIGN KEY (`semestre_id`) REFERENCES `SemesterNumber`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
